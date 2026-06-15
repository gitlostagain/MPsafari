/**
 * Shared zone-type filtering for availability views.
 * @module zoneFilters
 */

/**
 * Normalise zone IDs/names for fuzzy matching (hyphens ↔ spaces).
 * @param {string} id
 * @returns {string}
 */
export function normaliseZoneId(id) {
    return (id || '').toLowerCase().replace(/-/g, ' ').trim();
}

/**
 * Resolve whether a zone row represents a core zone.
 * @param {{ zoneId?: string, zoneName?: string, isCore?: boolean }} zoneData
 * @param {{ zones: { core: { id: string, name: string }[], buffer: { id: string, name: string }[] } }} reserve
 * @returns {boolean}
 */
export function resolveZoneIsCore(zoneData, reserve) {
    if (zoneData.isCore !== undefined) return zoneData.isCore;

    const nid = normaliseZoneId(zoneData.zoneId);
    const nname = normaliseZoneId(zoneData.zoneName);

    return reserve.zones.core.some(
        (z) => normaliseZoneId(z.id) === nid || normaliseZoneId(z.name) === nname
    );
}

/**
 * Filter zone rows by the selected zone type filter.
 * @param {Array} zones
 * @param {object} reserve
 * @param {'all'|'core'|'buffer'} zoneType
 * @returns {Array}
 */
export function filterZonesByType(zones, reserve, zoneType) {
    if (!zones || zoneType === 'all') return zones || [];

    return zones.filter((z) => {
        const isCore = resolveZoneIsCore(z, reserve);
        return zoneType === 'core' ? isCore : !isCore;
    });
}

/**
 * Human-readable label for the zone filter.
 * @param {'all'|'core'|'buffer'} zoneType
 * @returns {string}
 */
export function getZoneTypeLabel(zoneType) {
    if (zoneType === 'core') return 'Core Zones';
    if (zoneType === 'buffer') return 'Buffer Zones';
    return 'All Zones';
}

/**
 * Build a unique zone map from multi-day data for calendar rendering.
 * @param {Record<string, Array>} daysData
 * @param {string[]} dates
 * @param {object} reserve
 * @param {'all'|'core'|'buffer'} zoneType
 * @returns {Map<string, { zoneName: string, isCore: boolean }>}
 */
export function buildCalendarZoneMap(daysData, dates, reserve, zoneType) {
    const map = new Map();

    dates.forEach((d) => {
        const dayZones = daysData?.[d] || [];
        filterZonesByType(dayZones, reserve, zoneType).forEach((z) => {
            const key = normaliseZoneId(z.zoneId) || normaliseZoneId(z.zoneName);
            if (!key || map.has(key)) return;
            map.set(key, {
                zoneName: z.zoneName || z.zoneId,
                isCore: resolveZoneIsCore(z, reserve),
                matchId: z.zoneId,
            });
        });
    });

    return map;
}

/**
 * Find a zone row for a calendar cell.
 * @param {Array} dayZones
 * @param {string} zoneKey
 * @param {string} shift
 * @returns {object|undefined}
 */
export function findCalendarZone(dayZones, zoneKey, shift) {
    return dayZones.find(
        (z) => normaliseZoneId(z.zoneId) === zoneKey && z.shift === shift
    );
}