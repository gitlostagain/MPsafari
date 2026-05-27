/**
 * API fetch logic for connecting to the Flask backend.
 */

export async function fetchLiveAvailability(parkId, dateStr, shift, ticketType = 'N', vehicleType = 'Jeep', days = 1) {
  try {
    let url = `http://localhost:5000/api/availability?parkId=${parkId}&date=${dateStr}&shift=${shift}&ticketType=${ticketType}&vehicleType=${vehicleType}`;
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
