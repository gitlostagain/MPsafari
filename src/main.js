/**
 * MP Tiger Safari — Main Application Entry Point
 * Orchestrates all components and manages global state.
 * @module main
 */

import { reserves, recentAlerts } from './data/reserves.js';
import { renderSkeletons } from './ui/skeleton.js';
import { showToast } from './ui/toast.js';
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
    // Note: the dropdown's updateSelection already sets state.selectedReserves.
    // We keep this function for compatibility with other call sites (view toggle, etc.).
    if (Array.isArray(reserveIds)) {
        state.selectedReserves = reserveIds;
    } else if (reserveIds) {
        state.selectedReserves = [reserveIds];
    }

    // The redesigned custom dropdown owns checkbox + pill syncing internally.
    // We only do the shared side effects here.

    // Update stats bar (used by the floating stats and other places)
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

    // Scroll to the search area when user selects via other means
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

    // =====================================================
    // REDESIGNED CUSTOM MULTI-RESERVE DROPDOWN
    // - Cleaner structure, better keyboard support (arrows, typeahead, toggle)
    // - Still uses native checkboxes for excellent accessibility
    // - Same external behavior & state sync (no impact on search/results)
    // =====================================================

    // Remove legacy display element from original HTML
    document.getElementById('custom-select-display')?.remove();

    // Build the trigger area that shows pills or placeholder
    const trigger = document.createElement('div');
    trigger.className = 'custom-select-trigger';
    trigger.id = 'custom-select-trigger';
    trigger.setAttribute('tabindex', '-1'); // managed via wrapper
    const placeholder = document.createElement('span');
    placeholder.className = 'custom-select-placeholder';
    placeholder.textContent = 'Select one or more reserves…';
    trigger.appendChild(placeholder);
    wrapper.insertBefore(trigger, dropdown);

    // Chevron arrow (visual only)
    const arrow = document.createElement('span');
    arrow.className = 'custom-select-arrow';
    arrow.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>`;
    wrapper.appendChild(arrow);

    // Search input inside the dropdown (for filtering options)
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'dropdown-search';
    searchInput.placeholder = 'Search reserves…';
    searchInput.setAttribute('aria-label', 'Search tiger reserves');
    dropdown.prepend(searchInput);

    // Live filter as user types
    searchInput.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase().trim();
        const options = dropdown.querySelectorAll('.custom-option:not(.select-all-option)');
        options.forEach(opt => {
            const name = opt.dataset.reserveName || '';
            opt.style.display = name.includes(q) ? '' : 'none';
        });
    });
    searchInput.addEventListener('click', e => e.stopPropagation());

    // Populate options (native checkboxes = great a11y + easy multi-select)
    const activeReserves = reserves.filter(r => r.status !== 'coming-soon');

    // Select All
    const selectAllLabel = document.createElement('label');
    selectAllLabel.className = 'custom-option select-all-option';
    selectAllLabel.innerHTML = `<input type="checkbox" value="all" id="select-all-reserves" /><span><strong>Select All Parks</strong></span>`;
    dropdown.appendChild(selectAllLabel);

    activeReserves.forEach(r => {
        const label = document.createElement('label');
        label.className = 'custom-option';
        label.dataset.reserveId = r.id;
        label.dataset.reserveName = r.name.toLowerCase();
        label.tabIndex = -1; // we manage focus manually for arrows
        label.innerHTML = `<input type="checkbox" value="${r.id}" /><span>${r.name}</span>`;
        dropdown.appendChild(label);
    });

    // --- State sync helpers (centralized to avoid drift) ---
    let currentFocusIndex = -1; // for keyboard arrow navigation

    function getVisibleOptions() {
        return Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option)'))
            .filter(opt => opt.style.display !== 'none');
    }

    function syncCheckboxesFromState() {
        const allCbs = dropdown.querySelectorAll('.custom-option input[type="checkbox"]');
        const selectAllCb = dropdown.querySelector('#select-all-reserves');
        const parkCbs = Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option) input[type="checkbox"]'));

        parkCbs.forEach(cb => {
            cb.checked = state.selectedReserves.includes(cb.value);
            const label = cb.closest('.custom-option');
            if (label) label.classList.toggle('is-checked', cb.checked);
        });

        if (selectAllCb) {
            const activeCount = activeReserves.length;
            selectAllCb.checked = state.selectedReserves.length === activeCount && activeCount > 0;
        }
    }

    function syncPills() {
        trigger.innerHTML = '';
        const activeCount = activeReserves.length;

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
    }

    function updateSelection(newIds) {
        // Dedup + preserve order of appearance in UI
        const unique = [...new Set(newIds)];
        state.selectedReserves = unique;

        syncCheckboxesFromState();
        syncPills();
        selectReserve([...state.selectedReserves]);
    }

    // --- Keyboard navigation (redesigned for proper combobox-like experience) ---
    function handleDropdownKeydown(e) {
        const visibleOpts = getVisibleOptions();
        if (!visibleOpts.length) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            currentFocusIndex = (currentFocusIndex + 1) % visibleOpts.length;
            visibleOpts[currentFocusIndex].focus();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            currentFocusIndex = (currentFocusIndex - 1 + visibleOpts.length) % visibleOpts.length;
            visibleOpts[currentFocusIndex].focus();
        } else if (e.key === ' ' || e.key === 'Enter') {
            // Toggle the focused option's checkbox
            const focused = document.activeElement;
            if (focused && focused.classList.contains('custom-option')) {
                e.preventDefault();
                const cb = focused.querySelector('input[type="checkbox"]');
                if (cb) {
                    cb.checked = !cb.checked;
                    // Trigger change manually for consistency
                    const changeEvent = new Event('change', { bubbles: true });
                    cb.dispatchEvent(changeEvent);
                }
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            toggleDropdown(false);
            wrapper.focus();
        } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
            // Type-ahead: focus search and let it filter
            searchInput.focus();
            // Let the character go into the search input naturally
        }
    }

    function toggleDropdown(forceOpen) {
        const currentlyHidden = dropdown.classList.contains('hidden');
        let shouldOpen;
        if (forceOpen === undefined) {
            shouldOpen = currentlyHidden; // if it was hidden (closed), now open it
        } else {
            shouldOpen = !!forceOpen;
        }

        dropdown.classList.toggle('hidden', !shouldOpen);
        wrapper.classList.toggle('open', shouldOpen);
        wrapper.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');

        if (shouldOpen) {
            currentFocusIndex = -1;
            searchInput.focus();
            // select() optional for search UX
        } else {
            wrapper.focus();
        }
    }

    // Pill removal (works for both single pills and "clear all")
    trigger.addEventListener('click', (e) => {
        const btn = e.target.closest('.selected-pill-remove');
        if (!btn) return;

        e.stopPropagation();

        const id = btn.dataset.id;
        let newSelection = [...state.selectedReserves];

        if (id === 'clear-all') {
            newSelection = [];
            // Uncheck everything including select-all
            dropdown.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
        } else {
            newSelection = newSelection.filter(x => x !== id);
            const cb = dropdown.querySelector(`input[value="${id}"]`);
            if (cb) cb.checked = false;

            const selectAllCb = dropdown.querySelector('#select-all-reserves');
            if (selectAllCb) selectAllCb.checked = false;
        }

        updateSelection(newSelection);
    });

    // Open / close the dropdown
    wrapper.addEventListener('click', (e) => {
        // Don't toggle if user clicked inside an option or a pill remove
        if (e.target.closest('.custom-option') || e.target.closest('.selected-pill-remove') || e.target === searchInput) {
            return;
        }
        toggleDropdown();
    });

    // Basic keyboard to open the dropdown
    wrapper.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !dropdown.classList.contains('hidden') === false) {
            // Only act if closed
            e.preventDefault();
            toggleDropdown(true);
        }
    });

    // Keyboard navigation when the dropdown list has focus (arrows etc)
    dropdown.addEventListener('keydown', handleDropdownKeydown);

    // Note: We rely on native <label> + checkbox behavior for mouse clicks (no manual toggle here).
    // The keydown handler on the dropdown handles keyboard activation (arrows + Space/Enter).
    // This prevents double-toggling that was breaking selection in the previous redesign.

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!wrapper.contains(e.target)) {
            dropdown.classList.add('hidden');
            wrapper.classList.remove('open');
            wrapper.setAttribute('aria-expanded', 'false');
        }
    });

    // Central change handler for all checkboxes (including Select All)
    dropdown.addEventListener('change', (e) => {
        if (e.target.type !== 'checkbox') return;

        const isSelectAll = e.target.value === 'all';
        const parkCbs = Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option) input[type="checkbox"]'));

        if (isSelectAll) {
            const checked = e.target.checked;
            parkCbs.forEach(cb => cb.checked = checked);
        } else {
            // Keep Select All in sync
            const selectAllCb = dropdown.querySelector('#select-all-reserves');
            if (selectAllCb) {
                selectAllCb.checked = parkCbs.every(cb => cb.checked);
            }
        }

        // Derive final selection from actual checked state (single source of truth)
        const checkedIds = parkCbs.filter(cb => cb.checked).map(cb => cb.value);
        updateSelection(checkedIds);
    });

    // Initial sync from any pre-existing state (e.g. if restored later)
    syncCheckboxesFromState();
    syncPills();

    // Handle form submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.selectedReserves = Array.from(dropdown.querySelectorAll('.custom-option:not(.select-all-option) input:checked')).map(cb => cb.value);
        state.selectedDate = document.getElementById('search-date').value;
        state.selectedShift = 'both'; // Hidden from UI, default to both as per MP online
        syncSearchFilters();
        if (state.selectedReserves.length === 0 || !state.selectedDate) {
            wrapper.style.outline = '2px solid #C92A2A';
            showToast("Please select at least one Tiger Reserve to check availability.", "error");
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

    // Reset live indicator at start of new fetch (additive, no impact to data)
    document.getElementById('live-data-indicator')?.classList.add('hidden');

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

    // Show live data indicator (only on successful results). Non-breaking additive UI.
    const indicator = document.getElementById('live-data-indicator');
    const textEl = document.getElementById('live-data-text');
    const hasValidData = state.currentAvailabilityData && state.currentAvailabilityData.some(r => !r.error && (r.zones || r.daysData));
    if (indicator) {
        if (hasValidData) {
            indicator.classList.remove('hidden');
            if (textEl) {
                const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                textEl.textContent = `Live from MPOnline • ${time}`;
            }
        } else {
            indicator.classList.add('hidden');
        }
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
