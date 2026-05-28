import { state } from '../state.js';
import { showToast } from '../ui/toast.js';

export function renderCalendarView() {
    const resultsEl = document.getElementById('availability-results');
    const zonesGrid = document.getElementById('zones-grid');
    const summaryEl = document.getElementById('availability-summary');

    if (!resultsEl || !zonesGrid) return;
    if (!state.currentAvailabilityData || state.currentAvailabilityData.length === 0) return;

    resultsEl.classList.remove('hidden');
    summaryEl?.classList.remove('hidden');
    document.getElementById('cta-section')?.classList.remove('hidden');
    document.getElementById('pricing-section')?.classList.remove('hidden');

    let html = '';

    let dates = [];
    const firstValidResult = state.currentAvailabilityData.find(r => r.daysData);
    if (firstValidResult) {
        dates = Object.keys(firstValidResult.daysData).sort();
    } else {
        // Fallback: manually construct 7 days from selectedDate
        for (let i = 0; i < 7; i++) {
            const d = new Date(state.selectedDate + 'T12:00:00');
            d.setDate(d.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }
    }

    state.currentAvailabilityData.forEach(item => {
        const { reserve, daysData, error, source } = item;
        
        const statusBadge = reserve.status === 'limited' 
            ? `<span class="zone-type-badge badge-buffer" style="font-size:0.7rem;">Limited Slots</span>` 
            : '';

        html += `<div class="reserve-result-header" style="margin-top: 1.5rem;">
            <div class="reserve-result-header-left">
                <h3 class="reserve-result-name">${reserve.name}</h3>
                <span class="reserve-result-meta">${reserve.district} &bull; Core Zones Only ${statusBadge}</span>
            </div>
        </div>`;

        if (error) {
            html += `<div class="reserve-error">${error}</div>`;
            return;
        }

        // Render park-specific important notes
        if (reserve.importantNotes && reserve.importantNotes.length > 0) {
            reserve.importantNotes.forEach(note => {
                const icon = note.type === 'warning'
                    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
                    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
                html += `<div class="park-note park-note-${note.type}">${icon}<span>${note.text}</span></div>`;
            });
        }

        if (source === 'simulated') {
            showToast("MPOnline connection failed. Showing offline estimated availability.", "warning");
        }

        const coreZonesMap = new Map();
        dates.forEach(d => {
            if (daysData && daysData[d]) {
                daysData[d].filter(z => z.isCore).forEach(z => {
                    coreZonesMap.set(z.zoneId, z.zoneName);
                });
            }
        });

        if (coreZonesMap.size === 0) {
            html += `<div class="empty-state">No core zones available.</div>`;
            return;
        }

        html += `<div class="calendar-view-container">
            <table class="calendar-table">
                <thead>
                    <tr class="cal-tier-1">
                        <th rowspan="2" class="sticky-col">Core Zone</th>
                        ${dates.map(d => {
                            const dateObj = new Date(d + 'T00:00:00');
                            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                            const dayNum = dateObj.getDate();
                            const monthStr = dateObj.toLocaleDateString('en-US', { month: 'short' });
                            return `<th colspan="2"><div class="cal-header-date"><span class="cal-day-name">${dayName}</span><span class="cal-day-num">${dayNum} ${monthStr}</span></div></th>`;
                        }).join('')}
                    </tr>
                    <tr class="cal-tier-2">
                        ${dates.map(() => `
                            <th class="shift-col morning-col">M</th>
                            <th class="shift-col evening-col">E</th>
                        `).join('')}
                    </tr>
                </thead>
                <tbody>`;

        coreZonesMap.forEach((zoneName, zoneId) => {
            html += `<tr>
                <td class="sticky-col"><div class="cal-zone-name">${zoneName}</div></td>`;
            
            dates.forEach(d => {
                const dayZones = (daysData && daysData[d]) ? daysData[d] : [];
                
                ['morning', 'evening'].forEach(s => {
                    const zoneData = dayZones.find(z => z.zoneId === zoneId && z.shift === s);
                    
                    if (!zoneData) {
                        html += `<td><div class="cal-cell-empty">-</div></td>`;
                    } else if (zoneData.status === 'closed') {
                        html += `<td><div class="cal-cell cal-cell-closed">Closed</div></td>`;
                    } else {
                        const avail = zoneData.availableJeeps;
                        const statusClass = avail > 2 ? 'available' : avail > 0 ? 'limited' : 'full';
                        const text = avail > 0 ? `${avail}` : 'Full';
                        
                        if (avail > 0) {
                            html += `<td class="cal-cell-interactive" data-reserve="${reserve.shortName}" data-zone="${zoneName}" data-date="${d}">
                                <div class="avail-chip avail-chip-${s} ${statusClass}">${text}</div>
                            </td>`;
                        } else {
                            html += `<td><div class="cal-cell-empty" style="color:var(--status-full);font-weight:600;font-size:0.8rem;">Full</div></td>`;
                        }
                    }
                });
            });
            html += `</tr>`;
        });

        html += `</tbody></table></div>`;
    });

    zonesGrid.innerHTML = html;

    if (summaryEl) {
        summaryEl.innerHTML = `
            <div class="summary-card">
                <div class="summary-value">${dates.length}</div>
                <div class="summary-label">Days Fetched</div>
            </div>
            <div class="summary-card">
                <div class="summary-value">${state.selectedReserves.length}</div>
                <div class="summary-label">Reserves</div>
            </div>
        `;
    }
}
