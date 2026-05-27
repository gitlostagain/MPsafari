import { reserves } from './src/data/reserves.js';
import { getReserveAvailability } from './src/data/availability.js';

async function runTest() {
    const parkId = '2'; // Kanha
    const reserveId = 'kanha';
    
    // Test for a date that should have data
    const testDate = '2026-05-24';
    const shift = 'morning';

    // getReserveAvailability calls the API, but if the backend isn't running it will fall back to local simulated generation!
    // Wait, the instructions say "use python to scrape backend/app.py fallback logic and ensure the frontend UI mapping in src/data/reserves.js matches it perfectly. Verify the table UI rendering."
    // Let's actually test what getReserveAvailability returns.
    
    const availabilityData = await getReserveAvailability(reserveId, testDate, shift);
    
    const reserveInfo = reserves.find(r => r.id === reserveId);
    console.log(`Reserve: ${reserveInfo.name}`);
    console.log(`UI Core Zones:`, reserveInfo.zones.core.map(z => z.id));
    console.log(`UI Buffer Zones:`, reserveInfo.zones.buffer.map(z => z.id));
    
    const uiZones = [...reserveInfo.zones.core, ...reserveInfo.zones.buffer].map(z => z.id);
    const apiZones = availabilityData.map(z => z.zoneId);
    
    console.log(`API Zone IDs:`, apiZones);
    
    // Missing in API but present in UI
    const missingInApi = uiZones.filter(z => !apiZones.includes(z));
    console.log(`Zones in UI but missing in API fallback (will show empty/unknown):`, missingInApi);
    
    // Missing in UI but present in API
    const missingInUi = apiZones.filter(z => !uiZones.includes(z));
    console.log(`Zones in API but missing in UI:`, missingInUi);
    
}

runTest().catch(console.error);
