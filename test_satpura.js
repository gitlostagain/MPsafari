
import fs from 'fs';
import { reserves } from './src/data/reserves.js';
import { checkAvailability } from './src/data/availability.js';

async function run() {
    const satpura = reserves.find(r => r.id === 'satpura');
    console.log('Satpura from reserves.js:');
    console.log('Core Zones:', satpura.zones.core.map(z => z.id));
    console.log('Buffer Zones:', satpura.zones.buffer.map(z => z.id));

    try {
        const data = await checkAvailability('satpura', '2026-06-01', 'morning');
        console.log('\nAvailability response from fallback backend:');
        if (data && data.zones) {
            data.zones.forEach(z => {
                console.log(Zone:  () - IsCore: );
            });
        }
    } catch(err) {
        console.log('Error checking availability:', err);
    }
}
run();

