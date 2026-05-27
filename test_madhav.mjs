import { reserves } from './src/data/reserves.js';
import { generateMockAvailability } from './src/data/availability.js';

const madhav = reserves.find(r => r.parkId === 'MNP');
if (!madhav) {
    console.error('Reserve MNP not found');
    process.exit(1);
}

console.log('--- Reserve MNP Data ---');
console.log(JSON.stringify(madhav, null, 2));

const date = '2026-06-01';
const availability = generateMockAvailability(madhav, date);

console.log('--- Mock Availability Data for ' + date + ' ---');
console.log(JSON.stringify(availability, null, 2));

let allPassed = true;
// Check zones
const uiZones = [...madhav.zones.core, ...madhav.zones.buffer];
const uiZoneNames = uiZones.map(z => z.name);

// Are the zones in the availability data matching the UI zones?
availability.forEach(item => {
    if (!uiZoneNames.includes(item.zone)) {
        console.error('Mismatch: Zone ' + item.zone + ' in availability not found in UI zones');
        allPassed = false;
    }
});

if (allPassed) {
    console.log('SUCCESS: All checks passed!');
} else {
    console.log('FAILURE: Inconsistencies found.');
}
