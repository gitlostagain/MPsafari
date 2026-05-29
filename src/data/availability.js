/**
 * @fileoverview Mock availability data generator for tiger reserve safari booking.
 * Uses a seeded random approach so the same (reserve, date, zone, shift) combination
 * always returns identical availability data — providing consistency for users
 * across page refreshes and sessions.
 *
 * @module data/availability
 */

import { reserves } from './reserves.js';
import { fetchLiveAvailability } from '../api.js';

// ────────────────────────────────────────────────────────────────────────────────
// Internal Utilities
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Simple seeded pseudo-random number generator (Mulberry32).
 * Given the same seed, the sequence of outputs is fully deterministic.
 *
 * @param {number} seed - Integer seed value
 * @returns {function(): number} Function that returns a random float in [0, 1)
 */
function seededRandom(seed) {
  let state = seed | 0;
  return function () {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Hash a string into a 32-bit integer for use as a PRNG seed.
 * Uses the DJB2a (xor variant) algorithm for good distribution.
 *
 * @param {string} str - Input string to hash
 * @returns {number} 32-bit integer hash
 */
function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return hash >>> 0; // Ensure unsigned
}

/**
 * Determine which seasonal period a date falls in.
 *
 * @param {number} month - 1-indexed month (1 = January)
 * @returns {'summer'|'winter'|'shoulder'|'monsoon'}
 */
function getSeason(month) {
  if (month >= 7 && month <= 9) return 'monsoon';
  if (month >= 3 && month <= 6) return 'summer';
  if (month >= 10 || month <= 2) return 'winter';
  return 'shoulder';
}

/**
 * Base booking rate by season (fraction of capacity booked).
 * @type {Record<string, {min: number, max: number}>}
 */
const SEASON_BOOKING_RATES = {
  summer: { min: 0.80, max: 0.95 },
  winter: { min: 0.50, max: 0.75 },
  shoulder: { min: 0.40, max: 0.60 },
  monsoon: { min: 0, max: 0 },
};

/** Popular zone IDs that attract ~10% higher booking rates */
const POPULAR_ZONES = new Set([
  'tala',        // Bandhavgarh's star zone
  'kanha',       // Kanha's namesake zone
  'madla',       // Panna's primary zone
  'turia',       // Pench's main entry
  'touria',      // Pench's alternative spelling
  'madhai',      // Satpura's main zone
]);

// ────────────────────────────────────────────────────────────────────────────────
// Date / Schedule Helpers
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Check whether a date falls within the monsoon closure period (July 1 – September 30).
 *
 * @param {string} dateStr - Date in 'YYYY-MM-DD' format
 * @returns {boolean} True if the date is during monsoon closure
 */
export function isMonsoonClosed(dateStr) {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const month = parseInt(monthStr, 10);
  return month >= 7 && month <= 9;
}

/**
 * Check whether a given date and shift is a weekly off.
 * All MP tiger reserves close on Wednesday afternoon (evening shift).
 *
 * @param {string} dateStr - Date in 'YYYY-MM-DD' format
 * @param {string} shift - 'morning' or 'evening'
 * @returns {boolean} True if the shift is closed due to weekly off
 */
export function isWeeklyOff(dateStr, shift) {
  const date = new Date(dateStr + 'T12:00:00');
  const dayOfWeek = date.getUTCDay(); // 0 = Sunday, 3 = Wednesday
  return dayOfWeek === 3 && shift === 'evening';
}

/**
 * Check whether a date falls on a weekend (Saturday or Sunday).
 *
 * @param {string} dateStr - Date in 'YYYY-MM-DD' format
 * @returns {boolean}
 */
function isWeekend(dateStr) {
  const date = new Date(dateStr + 'T12:00:00');
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

// ────────────────────────────────────────────────────────────────────────────────
// Reserve Lookup
// ────────────────────────────────────────────────────────────────────────────────

/** @type {Map<string, import('./reserves.js').Reserve>} */
const reserveMap = new Map();
for (const reserve of reserves) {
  reserveMap.set(reserve.id, reserve);
}

/**
 * Determine whether a zone ID belongs to a core or buffer zone for a given reserve.
 *
 * @param {import('./reserves.js').Reserve} reserve
 * @param {string} zoneId
 * @returns {'core'|'buffer'|null}
 */
function getZoneType(reserve, zoneId) {
  if (reserve.zones.core.some((z) => z.id === zoneId)) return 'core';
  if (reserve.zones.buffer.some((z) => z.id === zoneId)) return 'buffer';
  return null;
}

// ────────────────────────────────────────────────────────────────────────────────
// Availability Generation
// ────────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} Seat
 * @property {boolean} booked - Whether this seat is occupied
 */

/**
 * @typedef {Object} Jeep
 * @property {string} id - Unique vehicle identifier (e.g. 'J-01')
 * @property {Seat[]} seats - Array of 6 seat objects
 */

/**
 * @typedef {Object} ZoneAvailability
 * @property {number} totalJeeps - Total vehicles available in this zone/shift
 * @property {number} bookedJeeps - Number of fully booked vehicles
 * @property {number} availableJeeps - Number of vehicles with at least one open seat
 * @property {number} totalSeats - Total passenger seats
 * @property {number} bookedSeats - Number of booked seats
 * @property {number} availableSeats - Number of remaining seats
 * @property {Jeep[]} jeeps - Per-vehicle seat-level detail
 * @property {'available'|'limited'|'full'|'closed'} status - Overall availability status
 */

/**
 * Get seat-level availability for a specific zone, date, and shift.
 *
 * The function is fully deterministic — the same inputs always produce
 * the same output thanks to seeded randomness derived from the arguments.
 *
 * @param {string} reserveId - Reserve slug (e.g. 'bandhavgarh')
 * @param {string} dateStr - Date in 'YYYY-MM-DD' format
 * @param {string} zoneId - Zone slug (e.g. 'tala')
 * @param {string} shift - 'morning' or 'evening'
 * @returns {ZoneAvailability}
 */
export function getZoneAvailability(reserveId, dateStr, zoneId, shift) {
  // ── Closed states ─────────────────────────────────────────────────────────
  if (isMonsoonClosed(dateStr) || isWeeklyOff(dateStr, shift)) {
    return {
      totalJeeps: 0,
      bookedJeeps: 0,
      availableJeeps: 0,
      totalSeats: 0,
      bookedSeats: 0,
      availableSeats: 0,
      jeeps: [],
      status: 'closed',
    };
  }

  const reserve = reserveMap.get(reserveId);

  // If reserve not found or coming-soon, return closed
  if (!reserve || reserve.status === 'coming-soon') {
    return {
      totalJeeps: 0,
      bookedJeeps: 0,
      availableJeeps: 0,
      totalSeats: 0,
      bookedSeats: 0,
      availableSeats: 0,
      jeeps: [],
      status: 'closed',
    };
  }

  // ── Seed setup ────────────────────────────────────────────────────────────
  const seedKey = `${reserveId}|${dateStr}|${zoneId}|${shift}`;
  const rng = seededRandom(hashString(seedKey));

  // ── Determine total jeeps ─────────────────────────────────────────────────
  const zoneType = getZoneType(reserve, zoneId);
  let totalJeeps;

  if (zoneType === 'core') {
    // Core zones: 12–20 jeeps per shift
    totalJeeps = 12 + Math.floor(rng() * 9); // 12-20
  } else if (zoneType === 'buffer') {
    // Buffer zones: 6–12 jeeps per shift
    totalJeeps = 6 + Math.floor(rng() * 7); // 6-12
  } else {
    // Unknown zone — treat as small core
    totalJeeps = 10 + Math.floor(rng() * 6);
  }

  const seatsPerJeep = 6;

  // ── Compute booking rate ──────────────────────────────────────────────────
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const month = parseInt(monthStr, 10);
  const season = getSeason(month);
  const rates = SEASON_BOOKING_RATES[season];

  // Base rate within the season's range
  let bookingRate = rates.min + rng() * (rates.max - rates.min);

  // Weekend boost: +20%
  if (isWeekend(dateStr)) {
    bookingRate = Math.min(1, bookingRate + 0.20);
  }

  // Core zones are 15-25% more booked than buffer
  if (zoneType === 'buffer') {
    bookingRate = Math.max(0, bookingRate - 0.15 - rng() * 0.10);
  }

  // Popular zones get an extra 10% boost
  if (POPULAR_ZONES.has(zoneId)) {
    bookingRate = Math.min(1, bookingRate + 0.10);
  }

  // Morning shift is 5-10% more popular
  if (shift === 'evening') {
    bookingRate = Math.max(0, bookingRate - 0.05 - rng() * 0.05);
  }

  // Limited reserves have fewer bookings overall
  if (reserve.status === 'limited') {
    bookingRate = Math.max(0, bookingRate * 0.6);
  }

  // ── Fill jeeps ────────────────────────────────────────────────────────────
  const jeeps = [];
  let totalBookedSeats = 0;
  let fullyBookedJeeps = 0;

  for (let i = 0; i < totalJeeps; i++) {
    const jeepId = `J-${String(i + 1).padStart(2, '0')}`;
    const seats = [];

    // Decide how many seats are booked on this jeep.
    // Seats fill left-to-right: once a seat is open, remaining seats are open.
    let seatsBooked = 0;
    for (let s = 0; s < seatsPerJeep; s++) {
      // Each seat's booking probability is influenced by the overall rate,
      // with a slight per-jeep and per-seat variance
      const seatProbability = bookingRate + (rng() - 0.5) * 0.15;
      if (rng() < seatProbability) {
        seatsBooked++;
      } else {
        // Once a seat isn't filled, the remaining seats stay empty (left-to-right fill)
        break;
      }
    }

    for (let s = 0; s < seatsPerJeep; s++) {
      seats.push({ booked: s < seatsBooked });
    }

    totalBookedSeats += seatsBooked;
    if (seatsBooked === seatsPerJeep) fullyBookedJeeps++;

    jeeps.push({ id: jeepId, seats });
  }

  const totalSeats = totalJeeps * seatsPerJeep;
  const availableSeats = totalSeats - totalBookedSeats;
  const availableJeeps = totalJeeps - fullyBookedJeeps;

  // ── Determine status ──────────────────────────────────────────────────────
  let status;
  if (availableSeats === 0) {
    status = 'full';
  } else if (availableSeats <= totalSeats * 0.2) {
    status = 'limited';
  } else {
    status = 'available';
  }

  return {
    totalJeeps,
    bookedJeeps: fullyBookedJeeps,
    availableJeeps,
    totalSeats,
    bookedSeats: totalBookedSeats,
    availableSeats,
    jeeps,
    status,
  };
}

/**
 * @typedef {Object} ZoneSummary
 * @property {string} zoneId - Zone slug identifier
 * @property {string} zoneName - Human-readable zone name
 * @property {'core'|'buffer'} type - Zone type
 * @property {ZoneAvailability} availability - Full availability data
 */

/**
 * @typedef {Object} ReserveAvailability
 * @property {string} reserveId - Reserve slug
 * @property {string} date - The queried date
 * @property {string} shift - 'morning' or 'evening'
 * @property {ZoneSummary[]} zones - Per-zone availability summaries
 * @property {number} totalAvailableSeats - Total open seats across all zones
 * @property {number} totalSeats - Total seats across all zones
 * @property {'available'|'limited'|'full'|'closed'} overallStatus - Aggregate status
 */

export async function getReserveAvailability(reserveId, dateStr, shift, ticketType = 'N', vehicleType = 'Jeep', days = 1) {
  const reserve = reserveMap.get(reserveId);
  if (!reserve) return days > 1 ? { data: {}, source: 'error' } : { data: [], source: 'error' };

  try {
    const response = await fetchLiveAvailability(reserve.parkId, dateStr, shift, ticketType, vehicleType, days);
    if (response && response.data) {
      return { data: response.data, source: response.source };
    }
    throw new Error("No data returned from backend.");
  } catch (error) {
    console.warn("MPOnline system is down or scraping failed. Falling back to offline simulator.");
    
    // Generate simulated data
    if (days === 1) {
      const zones = [];
      const allZones = [...reserve.zones.core, ...reserve.zones.buffer];
      const shifts = shift === 'both' ? ['morning', 'evening'] : [shift];
      for (const z of allZones) {
        for (const s of shifts) {
           const avail = getZoneAvailability(reserveId, dateStr, z.id, s);
           zones.push({
             zoneId: z.id,
             zoneName: z.name,
             isCore: reserve.zones.core.some(cz => cz.id === z.id),
             shift: s,
             ...avail
           });
        }
      }
      return { data: zones, source: 'simulated' };
    } else {
      const data = {};
      const startDate = new Date(dateStr + 'T12:00:00');
      const shifts = shift === 'both' ? ['morning', 'evening'] : [shift];
      for (let i = 0; i < days; i++) {
        const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
        const currDateStr = d.toISOString().split('T')[0];
        const zones = [];
        const allZones = [...reserve.zones.core, ...reserve.zones.buffer];
        for (const z of allZones) {
          for (const s of shifts) {
             const avail = getZoneAvailability(reserveId, currDateStr, z.id, s);
             zones.push({
               zoneId: z.id,
               zoneName: z.name,
               isCore: reserve.zones.core.some(cz => cz.id === z.id),
               shift: s,
               ...avail
             });
          }
        }
        data[currDateStr] = zones;
      }
      return { data, source: 'simulated' };
    }
  }
}

/**
 * @typedef {Object<string, 'available'|'limited'|'full'|'closed'>} MonthHeatmap
 * A mapping of 'YYYY-MM-DD' date strings to their aggregate availability status.
 */

/**
 * Generate an availability heatmap for an entire month.
 * Useful for calendar UI coloring — each date gets a single aggregate status.
 *
 * The morning shift is used as the representative shift since it's the primary
 * booking window. If morning is closed (monsoon/weekly off), the date is 'closed'.
 *
 * @param {string} reserveId - Reserve slug
 * @param {number} year - Full year (e.g. 2026)
 * @param {number} month - 1-indexed month (1 = January, 12 = December)
 * @returns {MonthHeatmap} Object mapping date strings to status
 */
export function getMonthAvailability(reserveId, year, month) {
  /** @type {MonthHeatmap} */
  const heatmap = {};

  // Determine the number of days in the month
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    // Check closures first for performance
    if (isMonsoonClosed(dateStr)) {
      heatmap[dateStr] = 'closed';
      continue;
    }

    // Use morning shift as representative for heatmap
    const reserve = reserveMap.get(reserveId);
    if (!reserve) {
        return {}; // Return empty if reserve is not found
    }

    let totalAvailableSeats = 0;
    let totalSeats = 0;
    
    const allZones = [...reserve.zones.core, ...reserve.zones.buffer];
    for (const zone of allZones) {
        const avail = getZoneAvailability(reserveId, dateStr, zone.id, 'morning');
        totalAvailableSeats += avail.availableSeats;
        totalSeats += avail.totalSeats;
    }
    
    let overallStatus;
    if (totalAvailableSeats === 0) {
        overallStatus = 'full';
    } else if (totalAvailableSeats <= totalSeats * 0.2) {
        overallStatus = 'limited';
    } else {
        overallStatus = 'available';
    }

    heatmap[dateStr] = overallStatus;
  }

  return heatmap;
}
