/**
 * API fetch logic for connecting to the Flask backend.
 */

// Auto-detect: use localhost for local dev, same-origin for production.
// Override by setting window.BACKEND_URL before this module loads.
const BACKEND_URL = window.BACKEND_URL
    || (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://127.0.0.1:5000'
        : '');

export async function fetchLiveAvailability(parkId, dateStr, shift, ticketType = 'N', days = 1) {
  try {
    let url = `${BACKEND_URL}/api/availability?parkId=${parkId}&date=${dateStr}&shift=${shift}&ticketType=${ticketType}`;
    if (days > 1) {
        url += `&days=${days}`;
    }
    const response = await fetch(url);
    if (response.ok) {
        const result = await response.json();
        if (result && result.data) {
            return result; // Return full object so we can read result.source
        }
    }
  } catch (error) {
    console.error(`Failed to fetch availability from backend for park ${parkId}:`, error);
  }
  return null;
}
