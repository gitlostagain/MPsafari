import { reserves } from './src/data/reserves.js';
import { getReserveAvailability, getMonthAvailability } from './src/data/availability.js';

const targetReserveId = 'mukundpur';

async function runTests() {
  console.log(`Starting QA test for reserve: ${targetReserveId}`);

  // 1. Check if reserve exists
  const reserve = reserves.find(r => r.id === targetReserveId);
  if (!reserve) {
    console.error(`FAIL: Reserve '${targetReserveId}' not found in reserves.js!`);
    return;
  }
  console.log('PASS: Reserve found.');

  // 2. Validate Reserve Fields
  const requiredFields = ['id', 'parkId', 'name', 'shortName', 'status', 'zones', 'safariTypes', 'pricing', 'timings', 'season', 'bookingUrl'];
  let missingFields = [];
  for (const field of requiredFields) {
    if (!reserve[field]) missingFields.push(field);
  }
  
  if (missingFields.length > 0) {
    console.error(`FAIL: Missing fields in reserve data: ${missingFields.join(', ')}`);
  } else {
    console.log('PASS: All required fields present.');
  }

  // Check zones structure
  if (reserve.zones) {
    if (!Array.isArray(reserve.zones.core) || !Array.isArray(reserve.zones.buffer)) {
      console.error('FAIL: reserve.zones must have "core" and "buffer" arrays.');
    } else {
      console.log('PASS: Zones structure is valid.');
    }
  }

  // 3. Test Availability Generation
  const dateStr = '2026-10-15'; // Safe date outside monsoon
  try {
    const availability = await getReserveAvailability(targetReserveId, dateStr, 'morning');
    if (!availability || availability.length === 0) {
      console.error(`FAIL: getReserveAvailability returned empty/invalid data for ${targetReserveId} on ${dateStr}.`);
    } else {
      console.log('PASS: Availability data generated successfully.');
      console.log(`Sample Availability Data for ${availability[0].zoneName}:`, availability[0]);
    }
  } catch (err) {
    console.error('FAIL: Exception during getReserveAvailability:', err.message);
  }

  // 4. Test Month Heatmap
  try {
    const heatmap = getMonthAvailability(targetReserveId, 2026, 10);
    if (!heatmap || Object.keys(heatmap).length === 0) {
      console.error(`FAIL: getMonthAvailability returned empty/invalid data for ${targetReserveId} in Oct 2026.`);
    } else {
      console.log('PASS: Month heatmap generated successfully.');
    }
  } catch (err) {
    console.error('FAIL: Exception during getMonthAvailability:', err.message);
  }
}

runTests();
