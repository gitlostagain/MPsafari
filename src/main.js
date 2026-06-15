/**
 * MP Tiger Safari — Main Application Entry Point
 * Orchestrates all components and manages global state.
 * @module main
 */

import { reserves, recentAlerts } from './data/reserves.js';
import { renderSkeletons } from './ui/skeleton.js';
import { renderAvailabilityGrid } from './views/singleDayView.js';
import { renderCalendarView } from './views/calendarView.js';
import {
    getReserveAvailability,
    isMonsoonClosed,
    isWeeklyOff
} from './data/availability.js';
import {
    formatDateISO,
    formatDateDisplay,
    formatDateShort,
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

    // Start firefly particles (pause when hero is off-screen to save CPU)
    const fireflies = new FireflySystem('firefly-canvas');
    fireflies.start();
    const heroSection = document.getElementById('hero');
    if (heroSection && fireflies.canvas) {
        const fireflyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    fireflies.start();
                } else {
                    fireflies.stop();
                }
            });
        }, { threshold: 0 });
        fireflyObserver.observe(heroSection);
    }

    // Dynamic copyright year
    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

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
        <div class="alert-item alert-${escapeHTML(alert.type)}">
            <span class="alert-icon">${escapeHTML(alert.icon)}</span>
            <span class="alert-text">${escapeHTML(alert.text)}</span>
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
        syncSearchFilters();
        if (state.selectedReserves.length === 0 || !state.selectedDate) {
            wrapper.style.outline = '2px solid #C92A2A';
            alert("Please select at least one Tiger Reserve to check availability.");
            setTimeout(() => wrapper.style.outline = '', 1500);
            return;
        }
        const d = new Date(state.selectedDate + 'T00:00:00');
        const statsDate = document.getElementById('stats-date-value');
        if (statsDate) statsDate.textContent = formatDateShort(d);
        state.hasSearched = true;
        fetchAndRenderAvailability();
    });

    function syncSearchFilters() {
        state.ticketType = document.getElementById('search-ticket')?.value || 'N';
        state.nationality = document.getElementById('search-nationality')?.value || 'indian';
        state.selectedZoneType = document.getElementById('search-zone-type')?.value || 'all';
    }

    function rerenderFromFilters() {
        syncSearchFilters();
        if (!state.hasSearched || !state.currentAvailabilityData?.length) return;
        if (state.viewMode === 'calendar') {
            renderCalendarView();
        } else {
            renderAvailabilityGrid();
        }
    }

    document.getElementById('search-nationality')?.addEventListener('change', rerenderFromFilters);
    document.getElementById('search-zone-type')?.addEventListener('change', rerenderFromFilters);

    document.getElementById('search-ticket')?.addEventListener('change', () => {
        syncSearchFilters();
        if (state.selectedReserves.length > 0 && state.selectedDate && state.hasSearched) {
            fetchAndRenderAvailability();
        }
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

    // Show Skeleton Loaders instead of generic spinner
    resultsEl.classList.remove('hidden');
    closedNotice?.classList.add('hidden');
    summaryEl?.classList.add('hidden');
    loadingState?.classList.add('hidden');
    
    document.getElementById('zones-grid').innerHTML = renderSkeletons(state.viewMode, 3);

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
            const response = await getReserveAvailability(reserveId, dateStr, shift, state.ticketType, days);

            if (response.source === 'error' || !response.data || (Array.isArray(response.data) && response.data.length === 0)) {
                return { 
                    reserve, 
                    error: "Live data is currently unavailable. MPOnline may be down or experiencing issues. Please try again later or check directly at forest.mponline.gov.in." 
                };
            }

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
                // Single day mapping - live data is always flat array of zones
                const zones = Array.isArray(data) ? data : [];
                return { reserve, zones, source };
            }
        } catch (error) {
            console.error(error);
            return { 
                reserve, 
                error: "Live data is currently unavailable. MPOnline may be down or experiencing issues. Please try again later or check directly at forest.mponline.gov.in." 
            };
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

// Functions renderAvailabilityGrid and renderCalendarView have been modularized and imported from src/views/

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

// ==========================================================================
// Log startup
// ==========================================================================
console.log('MP Tiger Safari loaded - clean professional booking edition');
