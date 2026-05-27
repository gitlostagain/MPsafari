import fs from 'fs';
import path from 'path';

// We can read reserves.js as text and extract Kanha data, or just use dynamic import if package.json has "type": "module"
async function test() {
    const { tigerReserves } = await import('file:///' + path.resolve('./src/data/reserves.js'));
    const kanha = tigerReserves.find(r => r.id === 'kanha');
    console.log("Kanha UI zones:");
    console.log("Core:", kanha.zones.core.map(z => z.id));
    console.log("Buffer:", kanha.zones.buffer.map(z => z.id));
    
    try {
        const response = await fetch('http://localhost:5000/api/availability?parkId=2&date=2026-06-01&shift=Morning');
        const data = await response.json();
        console.log("Backend zones:");
        data.forEach(z => {
            console.log(`- ${z.zoneId} (${z.isCore ? 'core' : 'buffer'})`);
        });
    } catch (err) {
        console.error("Backend fetch failed:", err.message);
    }
}
test();
