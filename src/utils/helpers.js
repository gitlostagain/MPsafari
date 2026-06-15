/**
 * Utility helpers for date formatting, status logic, and DOM helpers
 * @module helpers
 */

/**
 * Format a date object as 'YYYY-MM-DD'
 * @param {Date} date
 * @returns {string}
 */
export function formatDateISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Format a date as a human-readable string
 * @param {Date} date
 * @returns {string} e.g. "Fri, 23 May 2026"
 */
export function formatDateDisplay(date) {
    return date.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

/**
 * Format a date as short display
 * @param {Date} date
 * @returns {string} e.g. "23 May"
 */
export function formatDateShort(date) {
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
    });
}

/**
 * Get the day name
 * @param {Date} date
 * @returns {string}
 */
export function getDayName(date) {
    return date.toLocaleDateString('en-IN', { weekday: 'long' });
}

/**
 * Check if a date string is a weekend (Sat/Sun)
 * @param {string} dateStr - 'YYYY-MM-DD'
 * @returns {boolean}
 */
export function isWeekend(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDay();
    return day === 0 || day === 6;
}

/**
 * Check if a date string is a Wednesday
 * @param {string} dateStr
 * @returns {boolean}
 */
export function isWednesday(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.getDay() === 3;
}

/**
 * Get the availability status based on percentage booked
 * @param {number} booked
 * @param {number} total
 * @returns {'available' | 'limited' | 'full'}
 */
export function getAvailabilityStatus(booked, total) {
    if (total === 0) return 'full';
    const available = total - booked;
    const ratio = available / total;
    if (available === 0) return 'full';
    if (ratio <= 0.2) return 'limited';
    return 'available';
}

/**
 * Format price in INR
 * @param {number} amount
 * @returns {string}
 */
export function formatPrice(amount) {
    return '₹' + amount.toLocaleString('en-IN');
}

/**
 * Look up indicative permit price for a reserve.
 * @param {object} reserve
 * @param {'indian'|'foreign'} nationality
 * @param {string} dateStr - 'YYYY-MM-DD'
 * @param {'N'|'S'} ticketType - full vehicle or single seat
 * @returns {{ amount: number, detail: string }|null}
 */
export function getReservePermitPrice(reserve, nationality, dateStr, ticketType = 'N') {
    const tier = nationality === 'foreign' ? 'foreign' : 'indian';
    const pricing = reserve.pricing?.[tier];
    if (!pricing) return null;

    const base = isWeekend(dateStr) ? pricing.weekend : pricing.weekday;
    if (ticketType === 'S') {
        return {
            amount: Math.round(base / 6),
            detail: 'per seat (estimated — verify on MPOnline)',
        };
    }
    return {
        amount: base,
        detail: 'full vehicle permit (indicative)',
    };
}

/**
 * Format a pricing note for result headers.
 * @param {object} reserve
 * @param {'indian'|'foreign'} nationality
 * @param {string} dateStr
 * @param {'N'|'S'} ticketType
 * @returns {string}
 */
export function formatPricingNote(reserve, nationality, dateStr, ticketType = 'N') {
    const price = getReservePermitPrice(reserve, nationality, dateStr, ticketType);
    if (!price) return '';

    const natLabel = nationality === 'foreign' ? 'Foreign' : 'Indian';
    const dayLabel = isWeekend(dateStr) ? 'Weekend' : 'Weekday';
    const bookingLabel = ticketType === 'S' ? 'Single seat' : 'Full vehicle';

    return `${natLabel} · ${dayLabel} · ${bookingLabel} from ${formatPrice(price.amount)} — ${price.detail}`;
}

/**
 * Get the number of days in a month
 * @param {number} year
 * @param {number} month - 0-indexed
 * @returns {number}
 */
export function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

/**
 * Get the starting day of week for a month (0=Sun, 1=Mon, etc.)
 * @param {number} year
 * @param {number} month - 0-indexed
 * @returns {number}
 */
export function getFirstDayOfMonth(year, month) {
    return new Date(year, month, 1).getDay();
}

/**
 * Create a DOM element with optional attributes and children
 * @param {string} tag
 * @param {Object} attrs
 * @param {...(string|HTMLElement)} children
 * @returns {HTMLElement}
 */
export function createElement(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (key === 'className') {
            el.className = value;
        } else if (key === 'dataset') {
            for (const [dk, dv] of Object.entries(value)) {
                el.dataset[dk] = dv;
            }
        } else if (key.startsWith('on') && typeof value === 'function') {
            el.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (key === 'innerHTML') {
            el.innerHTML = value;
        } else {
            el.setAttribute(key, value);
        }
    }
    for (const child of children) {
        if (typeof child === 'string') {
            el.appendChild(document.createTextNode(child));
        } else if (child instanceof HTMLElement) {
            el.appendChild(child);
        }
    }
    return el;
}

/**
 * Smooth scroll to an element
 * @param {string} selector
 * @param {number} offset
 */
export function scrollToElement(selector, offset = -80) {
    const el = document.querySelector(selector);
    if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: 'smooth' });
    }
}

/**
 * Animate a counter from 0 to target
 * @param {HTMLElement} element
 * @param {number} target
 * @param {number} duration - ms
 * @param {string} suffix
 */
export function animateCounter(element, target, duration = 1500, suffix = '') {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        element.textContent = current + suffix;
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    requestAnimationFrame(update);
}

/**
 * Debounce a function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 200) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}
