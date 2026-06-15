/**
 * @fileoverview Live-only availability fetching for tiger reserve safari booking.
 * All responses come from the backend scraper (MPOnline). No simulated/fake data.
 *
 * @module data/availability
 */

import { reserves } from './reserves.js';
import { fetchLiveAvailability } from '../api.js';

// ────────────────────────────────────────────────────────────────────────────────
// Date / Schedule Helpers (used for deliberate closure checks before hitting live API)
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
  const dayOfWeek = date.getDay(); // 0 = Sunday, 3 = Wednesday
  return dayOfWeek === 3 && shift === 'evening';
}

// ────────────────────────────────────────────────────────────────────────────────
// Reserve Lookup
// ────────────────────────────────────────────────────────────────────────────────

/** @type {Map<string, import('./reserves.js').Reserve>} */
const reserveMap = new Map();
for (const reserve of reserves) {
  reserveMap.set(reserve.id, reserve);
}

// ────────────────────────────────────────────────────────────────────────────────
// Live Availability (no simulation/fallback generation)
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

// Simulated availability generation has been removed.
// The site now only serves real data from the backend scraper.
// getZoneAvailability was only used for the old offline simulator.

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

export async function getReserveAvailability(reserveId, dateStr, shift, ticketType = 'N', days = 1) {
  const reserve = reserveMap.get(reserveId);
  if (!reserve) return days > 1 ? { data: {}, source: 'error' } : { data: [], source: 'error' };

  try {
    const response = await fetchLiveAvailability(reserve.parkId, dateStr, shift, ticketType, days);
    if (response && response.data) {
      return { data: response.data, source: response.source || 'live' };
    }
    return { data: days > 1 ? {} : [], source: 'error' };
  } catch (error) {
    console.warn(`Failed to fetch live availability from backend for ${reserveId}:`, error);
    return { data: days > 1 ? {} : [], source: 'error' };
  }
}

/**
 * @typedef {Object<string, 'available'|'limited'|'full'|'closed'>} MonthHeatmap
 * A mapping of 'YYYY-MM-DD' date strings to their aggregate availability status.
 */

/**
 * Month heatmap generation removed along with simulated data.
 * The site now serves only live data from MPOnline via the backend.
 * Returns empty object (no simulated/fake month data will ever be generated).
 */
export function getMonthAvailability(reserveId, year, month) {
  return {};
}
