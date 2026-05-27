/**
 * MP Tiger Safari — Main Application Entry Point
 * Orchestrates all components and manages global state.
 * @module main
 */

import { reserves, recentAlerts } from './data/reserves.js';
import {
    getZoneAvailability,
    getReserveAvailability,
    getMonthAvailability,
    isMonsoonClosed,
    isWeeklyOff
} from './data/availability.js';
import {
    formatDateISO,
    formatDateDisplay,
    formatDateShort,
    formatPrice,
    getDaysInMonth,
    getFirstDayOfMonth,
    isWeekend,
    scrollToElement,
    createElement,
    getAvailabilityStatus
} from './utils/helpers.js';
import {
    initScrollReveal,
    initStatsBar,
    initCounterAnimations,
    FireflySystem,
    initTiltEffect,
    initSmoothScroll
} from './utils/animations.js';

import { state } from './state.js';

// ─── Utility ──────────────────────────────────────────────────
function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ─── Initialize App ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Initialize premium date picker (Flatpickr)
    const dateInput = document.getElementById('search-date');
    if (window.flatpickr) {
        window.flatpickr(dateInput, {
            minDate: "today",
            dateFormat: "Y-m-d",
            disableMobile: true,
            onChange: function(selectedDates, dateStr, instance) {
                state.selectedDate = dateStr;
            }
        });
    }

    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tmrwStr = formatDateISO(tomorrow);
    if (dateInput) {
        dateInput.value = tmrwStr;
        if (dateInput._flatpickr) {
            dateInput._flatpickr.setDate(tmrwStr);
        }
    }
    state.selectedDate = tmrwStr;

    // Initialize all sections
    renderAlerts();
    initSearchForm();
    initModal();

    // Initialize animations
    initScrollReveal();
    initStatsBar();
    initCounterAnimations();
    initSmoothScroll();

    // Start firefly particles
    const fireflies = new FireflySystem('firefly-canvas');
    fireflies.start();

    // Bind alerts dismiss
    document.getElementById('dismiss-alerts')?.addEventListener('click', () => {
        document.getElementById('alerts')?.classList.add('hidden');
    });
});

// ─── Alerts Banner ───────────────────────────────────────────
function renderAlerts() {
    const track = document.getElementById('alerts-track');
    if (!track) return;

    track.innerHTML = recentAlerts.map(alert => `
        <div class="alert-item alert-${alert.type}">
            <span class="alert-icon">${alert.icon}</span>
            <span class="alert-text">${alert.text}</span>
        </div>
    `).join('');
}

// ─── Select Reserve ──────────────────────────────────────────
function selectReserve(reserveIds) {
    state.selectedReserves = Array.isArray(reserveIds) ? reserveIds : [reserveIds];


    // Update pills
    document.querySelectorAll('#reserve-pills .pill').forEach(pill => {
        pill.classList.toggle('active', state.selectedReserves.includes(pill.dataset.reserveId));
    });

    // Sync checkboxes with state
    document.querySelectorAll('.custom-option input[type="checkbox"]').forEach(cb => {
        cb.checked = state.selectedReserves.includes(cb.value);
        const opt = cb.closest('.custom-option');
        if (opt) opt.classList.toggle('is-checked', cb.checked);
    });
    // Sync pills in trigger
    const triggerEl = document.getElementById('custom-select-trigger');
    if (triggerEl) {
        triggerEl.innerHTML = '';
        const activeCount = reserves.filter(r => r.status !== 'coming-soon').length;
        if (state.selectedReserves.length === 0) {
            const p = document.createElement('span');
            p.className = 'custom-select-placeholder';
            p.textContent = 'Select one or more reserves\u2026';
            triggerEl.appendChild(p);
        } else if (state.selectedReserves.length > 2) {
            const pill = document.createElement('span');
            pill.className = 'selected-pill';
            const text = state.selectedReserves.length === activeCount ? 'All Parks Selected' : `${state.selectedReserves.length} Parks Selected`;
            pill.innerHTML = `${text}<span class="selected-pill-remove" data-id="clear-all">\u00d7</span>`;
            triggerEl.appendChild(pill);
        } else {
            state.selectedReserves.forEach(id => {
                const r = reserves.find(x => x.id === id);
                if (!r) return;
                const pill = document.createElement('span');
                pill.className = 'selected-pill';
                pill.innerHTML = `${r.shortName}<span class="selected-pill-remove" data-id="${r.id}">\u00d7</span>`;
                triggerEl.appendChild(pill);
            });
        }
    }

    // Update stats bar
    const statsName = document.getElementById('stats-reserve-name');
    if (statsName) {
        if (state.selectedReserves.length === 1) {
            const reserve = reserves.find(r => r.id === state.selectedReserves[0]);
            statsName.textContent = reserve ? reserve.shortName : '';
        } else if (state.selectedReserves.length > 1) {
            statsName.textContent = `${state.selectedReserves.length} Parks Selected`;
        } else {
            statsName.textContent = 'None selected';
        }
    }

    // Show/hide vehicle selector for Kanha
    const vehicleContainer = document.getElementById('search-vehicle-container');
    if (vehicleContainer) {
        if (state.selectedReserves.includes('kanha') || state.selectedReserves.some(id => reserves.find(r => r.id === id)?.safariTypes.some(s => s.type === 'canter'))) {
            vehicleContainer.classList.remove('hidden');
        } else {
            vehicleContainer.classList.add('hidden');
        }
    }

    // Scroll to search form
    scrollToElement('#availability');
}

// ─── Update Pricing ──────────────────────────────────────────


// ─── Search Form Initialization ────────────────────────────────
function initSearchForm() {
    const form = document.getElementById('availability-search-form');
    const dropdown = document.getElementById('custom-select-dropdown');
    const wrapper = document.getElementById('custom-reserve-select-wrapper');
    if (!dropdown || !form) return;

    // View Mode Toggle
    const viewBtns = document.querySelectorAll('.view-btn');
    viewBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            viewBtns.forEach(b => b.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            state.viewMode = target.dataset.mode;
            
            // Auto-refresh if data is ready and search was triggered at least once
            if (state.selectedReserves.length > 0 && state.selectedDate && state.hasSearched) {
                fetchAndRenderAvailability();
            }
        });
    });

    // Remove old static display element
    document.getElementById('custom-select-display')?.remove();

    // Build pill trigger
    const trigger = document.createElement('div');
    trigger.className = 'custom-select-trigger';
    trigger.id = 'custom-select-trigger';
    const placeholder = document.createElement('span');
    placeholder.className = 'custom-select-placeholder';
    placeholder.textContent = 'Select one or more reserves…';
    trigger.appendChild(placeholder);
    wrapper.insertBefore(trigger, dropdown);

    // Chevron arrow
    const arrow = document.createElement('span');
    arrow.className = 'custom-select-arrow';
    arrow.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>`;
    wrapper.appendChild(arrow);

    // Search box inside dropdown
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'dropdown-search';
    searchInput.placeholder = 'Search reserves…';
    dropdown.prepend(searchInput);
    searchInput.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase();
        dropdown.querySelectorAll('.custom-option').forEach(opt => {
            opt.style.display = (opt.dataset.reserveName || '').includes(q) ? '' : 'none';
        });
    });
    searchInput.addEventListener('click', e => e.stopPropagation());

    // Populate reserve options
    const activeReserves = reserves.filter(r => r.status !== 'coming-soon');
    
    // Select All option
    const selectAllLabel = document.createElement('label');
    selectAllLabel.className = 'custom-option select-all-option';
    selectAllLabel.innerHTML = `<input type="checkbox" value="all" id="select-all-reserves" /><span><strong>Select All Parks</strong></span>`;
    dropdown.appendChild(selectAllLabel);

    activeReserves.forEach(r => {
        const label = document.createElement('label');
        label.className = 'custom-option';
        label.dataset.reserveId = r.id;
        label.dataset.reserveName = r.name.toLowerCase();
        label.innerHTML = `<input type="checkbox" value="${r.id}" /><span>${r.name}</span>`;
        dropdown.appendChild(label);
    });

    // Rebuild pills from state
    function syncTrigger() {
        trigger.innerHTML = '';
        const activeCount = reserves.filter(r => r.status !== 'coming-soon').length;
        if (state.selectedReserves.length === 0) {
            trigger.appendChild(placeholder);
        } else if (state.selectedReserves.length > 2) {
            const pill = document.createElement('span');
            pill.className = 'selected-pill';
            const text = state.selectedReserves.length === activeCount ? 'All Parks Selected' : `${state.selectedReserves.length} Parks Selected`;
            pill.innerHTML = `${text}<span class="selected-pill-remove" data-id="clear-all">×</span>`;
            trigger.appendChild(pill);
        } else {
            state.selectedReserves.forEach(id => {
                const r = reserves.find(x => x.id === id);
                if (!r) return;
                const pill = document.createElement('span');
                pill.className = 'selected-pill';
                pill.innerHTML = `${r.shortName}<span class="selected-pill-remove" data-id="${r.id}">×</span>`;
                trigger.appendChild(pill);
            });
        }
        dropdown.querySelectorAll('.custom-option').forEach(opt => {
            const cb = opt.querySelector('input');
            if (cb) opt.classList.toggle('is-checked', cb.checked);
        });
    }

    // Remove pill on × click
    trigger.addEventListener('click', (e) => {
        const btn = e.target.closest('.selected-pill-remove');
        if (!btn) return;
        e.stopPropagation();
        const id = btn.dataset.id;
        
        if (id === 'clear-all') {
            dropdown.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
            state.selectedReserves = [];
        } else {
            const cb = dropdown.querySelector(`input[value="${id}"]`);
            if (cb) cb.checked = false;
            state.selectedReserves = state.selectedReserves.filter(x => x !== id);
            
            // Uncheck 'Select All' if a specific item is unchecked
            const selectAllCb = dropdown.querySelector('#select-all-reserves');
            if (selectAllCb) selectAllCb.checked = false;
        }
        
        syncTrigger();
        selectReserve([...state.selectedReserves]);
    });

    // Toggle dropdown open/close
    wrapper.addEventListener('click', (e) => {
        if (e.target.closest('.custom-option') || e.target.closest('.selected-pill-remove') || e.target === searchInput) return;
        const isOpen = !dropdown.classList.contains('hidden');
        dropdown.classList.toggle('hidden', isOpen);
        wrapper.classList.toggle('open', !isOpen);
        wrapper.setAttribute('aria-expanded', !isOpen);
        if (!isOpen) searchInput.focus();
    });

    // Keyboard accessibility for dropdown
    wrapper.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            wrapper.click();
        }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (!wrapper.contains(e.target)) {
            dropdown.classList.add('hidden');
            wrapper.classList.remove('open');
            wrapper.setAttribute('aria-expanded', 'false');
        }
    });

    // Handle checkbox changes
    dropdown.addEventListener('change', (e) => {
        if (e.target.type !== 'checkbox') return;
        
        const isSelectAll = e.target.value === 'all';
        const allParkCheckboxes = Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option) input[type="checkbox"]'));
        
        if (isSelectAll) {
            const isChecked = e.target.checked;
            allParkCheckboxes.forEach(cb => cb.checked = isChecked);
        } else {
            const selectAllCb = dropdown.querySelector('#select-all-reserves');
            if (selectAllCb) {
                selectAllCb.checked = allParkCheckboxes.every(cb => cb.checked);
            }
        }
        
        const checked = Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option) input:checked')).map(cb => cb.value);
        selectReserve(checked);
        syncTrigger();
    });

    // Handle form submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.selectedReserves = Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option) input:checked')).map(cb => cb.value);
        state.selectedDate = document.getElementById('search-date').value;
        state.selectedShift = 'both'; // Hidden from UI, default to both as per MP online
        state.ticketType = document.getElementById('search-ticket').value;
        state.vehicleType = document.getElementById('search-vehicle')?.value || 'Jeep';
        state.nationality = document.getElementById('search-nationality')?.value || 'indian';
        state.selectedZoneType = document.getElementById('search-zone-type')?.value || 'all';
        if (state.selectedReserves.length === 0 || !state.selectedDate) {
            wrapper.style.outline = '2px solid #C92A2A';
            setTimeout(() => wrapper.style.outline = '', 1500);
            return;
        }
        const d = new Date(state.selectedDate + 'T00:00:00');
        const statsDate = document.getElementById('stats-date-value');
        if (statsDate) statsDate.textContent = formatDateShort(d);
        state.hasSearched = true;
        fetchAndRenderAvailability();
    });
}

// ─── Fetch and Render Availability ──────────────────────────────
async function fetchAndRenderAvailability() {
    const resultsEl = document.getElementById('availability-results');
    const closedNotice = document.getElementById('closed-notice');
    const summaryEl = document.getElementById('availability-summary');
    const loadingState = document.getElementById('loading-state');

    if (!resultsEl || !loadingState) return;
    if (state.selectedReserves.length === 0 || !state.selectedDate) return;

    // Show Loading
    resultsEl.classList.add('hidden');
    closedNotice?.classList.add('hidden');
    summaryEl?.classList.add('hidden');
    document.getElementById('cta-section')?.classList.add('hidden');
    document.getElementById('pricing-section')?.classList.add('hidden');
    loadingState.classList.remove('hidden');

    const dateStr = state.selectedDate;
    const isCalendar = state.viewMode === 'calendar';
    const shift = isCalendar ? 'both' : state.selectedShift;
    const days = isCalendar ? 7 : 1;

    const fetchPromises = state.selectedReserves.map(async reserveId => {
        const reserve = reserves.find(r => r.id === reserveId);
        if (!reserve) return null;

        // Block coming-soon parks from showing fake availability
        if (reserve.status === 'coming-soon') {
            return { reserve, error: `${reserve.name} is not yet open for safari bookings. Booking infrastructure is under development.` };
        }

        if (isMonsoonClosed(dateStr)) {
            return { reserve, error: `${reserve.name} is closed during the monsoon season (July \u2013 September).` };
        }
        if (isWeeklyOff(dateStr, shift) && !isCalendar) {
            return { reserve, error: `${reserve.name} core zones are closed on Wednesday evenings.` };
        }

        try {
            const response = await getReserveAvailability(reserveId, dateStr, shift, state.ticketType, state.vehicleType, days);
            const data = response.data;
            const source = response.source;
            
            if (isCalendar) {
                // Multi-day mapping { "YYYY-MM-DD": [...] }
                const daysData = {};
                for (const [dKey, dZones] of Object.entries(data)) {
                    if (Array.isArray(dZones)) {
                        daysData[dKey] = dZones.map(z => ({
                            zoneId: z.zoneId || z.id,
                            zoneName: z.zoneName || z.name,
                            shift: z.shift,
                            totalJeeps: (z.availability ? z.availability.totalJeeps : z.totalJeeps),
                            bookedJeeps: (z.availability ? z.availability.bookedJeeps : z.bookedJeeps),
                            availableJeeps: (z.availability ? z.availability.availableJeeps : z.availableJeeps),
                            status: (z.availability ? z.availability.status : z.status),
                            isCore: (z.isCore !== undefined ? z.isCore : (z.type === 'core'))
                        }));
                    } else {
                        daysData[dKey] = [];
                    }
                }
                return { reserve, daysData, source };
            } else {
                // Single day mapping
                let zones = data;
                if (data && data.zones) {
                    zones = data.zones.map(z => ({
                        zoneId: z.zoneId,
                        zoneName: z.zoneName,
                        totalJeeps: z.availability.totalJeeps,
                        bookedJeeps: z.availability.bookedJeeps,
                        availableJeeps: z.availability.availableJeeps,
                        status: z.availability.status,
                        isCore: z.isCore
                    }));
                }
                return { reserve, zones, source };
            }
        } catch (error) {
            console.error(error);
            return { reserve, error: "Failed to fetch data." };
        }
    });

    const results = await Promise.all(fetchPromises);
    state.currentAvailabilityData = results.filter(r => r !== null);

    loadingState.classList.add('hidden');
    if (isCalendar) {
        renderCalendarView();
    } else {
        renderAvailabilityGrid();
    }
}

function renderAvailabilityGrid() {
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

        if (error) {
            const isComingSoon = reserve.status === 'coming-soon';
            html += `<div class="result-info-banner ${isComingSoon ? 'banner-coming-soon' : 'banner-error'}">
                <span class="banner-icon">${isComingSoon ? '🔜' : 'ℹ️'}</span>
                <p>${error}</p>
            </div>`;
            return;
        }
        
        if (source === 'simulated') {
            html += `<div class="result-info-banner banner-error" style="background:var(--bg-tertiary);border-color:#ff9800;color:#e65100;">
                <span class="banner-icon">⚠️</span>
                <p>MPOnline connection failed. Showing offline estimated availability.</p>
            </div>`;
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
            html += `<div class="result-info-banner banner-error"><span class="banner-icon">ℹ</span><p>No ${state.selectedZoneType} zones found for the selected filters.</p></div>`;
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
            // Resilient matching: normalise both sides before comparing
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
                            ${isCore ? '🟢 Core' : '🟡 Buffer'}
                        </span>
                        ${zoneData.shift ? `<span class="zone-type-badge" style="margin-left: 6px; background: rgba(255,255,255,0.05); color: var(--text-secondary); border: 1px solid var(--border-light);">${zoneData.shift === 'morning' ? '🌅 Morning' : '🌆 Evening'}</span>` : ''}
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

// ─── Modal Initialization ────────────────────────────────────
function initModal() {
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const overlay = document.querySelector('.modal-overlay');
    const form = document.getElementById('booking-inquiry-form');
    const modalContent = document.getElementById('booking-modal-content');
    const modalSuccess = document.getElementById('booking-modal-success');

    if (!modal) return;

    const closeModal = () => {
        modal.classList.add('hidden');
        // Reset form state after close
        setTimeout(() => {
            modalContent.classList.remove('hidden');
            modalSuccess.classList.add('hidden');
            if (form) form.reset();
        }, 300);
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay) overlay.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Simulate API submit
            modalContent.classList.add('hidden');
            modalSuccess.classList.remove('hidden');
        });
    }

    // Use event delegation for dynamically created "Book Now" buttons and calendar cells
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('.book-internal-btn') || e.target.closest('.cal-cell-interactive');
        if (btn) {
            const zoneName = btn.dataset.zone || 'the selected zone';
            const reserveName = btn.dataset.reserve || 'the reserve';
            const overrideDate = btn.dataset.date;
            
            const rNameEl = document.getElementById('modal-reserve-name');
            const zNameEl = document.getElementById('modal-zone-name');
            if (rNameEl) rNameEl.textContent = reserveName;
            if (zNameEl) zNameEl.textContent = overrideDate ? `${zoneName} (on ${overrideDate})` : zoneName;

            modal.classList.remove('hidden');
        }
    });
}

// ─── Render Calendar View ──────────────────────────────────────────
function renderCalendarView() {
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

        if (source === 'simulated') {
            html += `<div class="result-info-banner banner-error" style="background:var(--bg-tertiary);border-color:#ff9800;color:#e65100;margin:1rem 0;">
                <span class="banner-icon">⚠️</span>
                <p>MPOnline connection failed. Showing offline estimated availability.</p>
            </div>`;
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

        html += `<div class="calendar-table-wrapper">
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
                        html += `<td><div class="cal-cell-empty">—</div></td>`;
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

    const helpers = document.createElement('div');
    helpers.id = 'helpers-trigger';
    const existingTrigger = document.getElementById('helpers-trigger');
    if(!existingTrigger){
         document.body.appendChild(helpers);
         // using the existing utility
         import('./utils/helpers.js').then(m => m.scrollToElement('#availability-results'));
    }
}

// ─── Log startup ─────────────────────────────────────────────
console.log('MP Tiger Safari loaded — clean professional booking edition');
