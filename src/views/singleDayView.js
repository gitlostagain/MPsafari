import { state } from '../state.js';
import { showToast } from '../ui/toast.js';
import { getAvailabilityStatus } from '../utils/helpers.js';

export function renderAvailabilityGrid() {
    const resultsEl = document.getElementById('availability-results');
    const zonesGrid = document.getElementById('zones-grid');
    const summaryEl = document.getElementById('availability-summary');

    if (!resultsEl || !zonesGrid) return;
    if (!state.currentAvailabilityData || state.currentAvailabilityData.length === 0) return;

    resultsEl.classList.remove('hidden');
    summaryEl?.classList.remove('hidden');
    document.getElementById('cta-section')?.classList.remove('hidden');
    document.getElementById('pricing-section')?.classList.remove('hidden');

    let totalJeeps = 0, totalBooked = 0;
    let html = '';

    // Normalise zone IDs: treat hyphens and spaces as equivalent for matching
    const normaliseId = (id) => (id || '').toLowerCase().replace(/-/g, ' ');

    state.currentAvailabilityData.forEach(item => {
        const { reserve, zones, error, source } = item;

        const statusBadge = reserve.status === 'limited'
            ? `<span class="zone-type-badge badge-buffer" style="font-size:0.7rem;">Limited Slots</span>`
            : '';

        html += `<div class="reserve-result-header">
            <div class="reserve-result-header-left">
                <h3 class="reserve-result-name">${reserve.name}</h3>
                <span class="reserve-result-meta">${reserve.district} &bull; ${reserve.tigerCount} Tigers ${statusBadge}</span>
            </div>
        </div>`;

        // Render park-specific important notes
        if (reserve.importantNotes && reserve.importantNotes.length > 0) {
            reserve.importantNotes.forEach(note => {
                const icon = note.type === 'warning'
                    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
                    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
                html += `<div class="park-note park-note-${note.type}">${icon}<span>${note.text}</span></div>`;
            });
        }

        if (error) {
            const isComingSoon = reserve.status === 'coming-soon';
            html += `<div class="result-info-banner ${isComingSoon ? 'banner-coming-soon' : 'banner-error'}">
                <span class="banner-icon">${isComingSoon ? '⏳' : '⚠️'}</span>
                <p>${error}</p>
            </div>`;
            return;
        }

        if (source === 'simulated') {
            showToast("MPOnline connection failed. Showing offline estimated availability.", "warning");
        }

        let filteredZones = zones || [];
        if (state.selectedZoneType === 'core') {
            filteredZones = filteredZones.filter(a => a.isCore === true || (a.isCore === undefined && reserve.zones.core.map(z => normaliseId(z.id)).includes(normaliseId(a.zoneId))));
        } else if (state.selectedZoneType === 'buffer') {
            filteredZones = filteredZones.filter(a => a.isCore === false || (a.isCore === undefined && reserve.zones.buffer.map(z => normaliseId(z.id)).includes(normaliseId(a.zoneId))));
        }

        filteredZones.forEach(z => {
            totalJeeps += z.totalJeeps || 0;
            totalBooked += z.bookedJeeps || 0;
        });

        if (filteredZones.length === 0) {
            html += `<div class="result-info-banner banner-error"><span class="banner-icon">⚠️</span><p>No ${state.selectedZoneType} zones found for the selected filters.</p></div>`;
            return;
        }

        html += `<div class="availability-table-wrapper animate-fade-in-up">
            <table class="availability-table">
                <thead>
                    <tr>
                        <th>Zone / Gate</th>
                        <th>Type</th>
                        <th>Available</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>`;

        html += filteredZones.map(zoneData => {
            const allZones = [...reserve.zones.core, ...reserve.zones.buffer];
            const zoneInfo = allZones.find(z => normaliseId(z.id) === normaliseId(zoneData.zoneId))
                          || allZones.find(z => normaliseId(z.name) === normaliseId(zoneData.zoneName || ''));
            const isCore = zoneData.isCore !== undefined
                ? zoneData.isCore
                : reserve.zones.core.some(z => normaliseId(z.id) === normaliseId(zoneData.zoneId));
            const statusClass = getAvailabilityStatus(zoneData.bookedJeeps, zoneData.totalJeeps);
            const availCount = zoneData.availableJeeps ?? 0;

            return `
                <tr>
                    <td>
                        <span class="table-zone-name">${zoneInfo?.name || zoneData.zoneName || zoneData.zoneId}</span>
                        ${zoneInfo?.gate ? `<div class="table-zone-meta"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> ${zoneInfo.gate}</div>` : ''}
                    </td>
                    <td>
                        <span class="zone-type-badge ${isCore ? 'badge-core' : 'badge-buffer'}">
                            ${isCore ? 'Core' : 'Buffer'}
                        </span>
                        ${zoneData.shift ? `<span class="zone-type-badge" style="margin-left: 6px; background: rgba(255,255,255,0.05); color: var(--text-secondary); border: 1px solid var(--border-light);">${zoneData.shift === 'morning' ? 'Morning' : 'Evening'}</span>` : ''}
                    </td>
                    <td><span class="avail-chip ${statusClass}">${availCount} Jeeps</span></td>
                    <td>
                        ${availCount > 0
                            ? `<button class="btn-primary btn-sm book-internal-btn" data-reserve="${reserve.shortName}" data-zone="${zoneInfo?.name || zoneData.zoneId}">Book Now</button>`
                            : `<span style="font-size:0.82rem;color:var(--status-full);font-weight:600;">Fully Booked</span>`}
                    </td>
                </tr>
            `;
        }).join('');

        html += `</tbody></table></div>`;
    });

    zonesGrid.innerHTML = html;

    const totalAvailable = totalJeeps - totalBooked;
    const totalAvailableSeats = totalAvailable * 6;

    const el = (id) => document.getElementById(id);
    if (el('total-jeeps')) el('total-jeeps').textContent = totalJeeps;
    if (el('available-jeeps')) el('available-jeeps').textContent = totalAvailable;
    if (el('booked-jeeps')) el('booked-jeeps').textContent = totalBooked;
    if (el('available-seats')) el('available-seats').textContent = totalAvailableSeats;
    if (el('stats-avail-value')) el('stats-avail-value').textContent = `${totalAvailable} jeeps`;
}
