import fs from 'fs';
import { reserves } from './src/data/reserves.js';
import { getZoneAvailability } from './src/data/availability.js';

async function runQA() {
    console.log("Starting QA for Pench...");

    // 1. UI Data QA
    const pench = reserves.find(r => r.id === 'pench');
    if (!pench) {
        throw new Error("Pench reserve not found in reserves.js");
    }

    if (pench.parkId !== '4') {
        throw new Error(`Expected parkId '4', got ${pench.parkId}`);
    }

    const coreZones = pench.zones.core.map(z => z.id.toLowerCase());
    const bufferZones = pench.zones.buffer.map(z => z.id.toLowerCase());

    console.log("UI Core Zones:", coreZones);
    console.log("UI Buffer Zones:", bufferZones);
    console.log("Pricing Indian:", pench.pricing.indian);
    console.log("Pricing Foreign:", pench.pricing.foreign);

    // Generate mock availability data from local frontend module
    console.log("\nTesting getZoneAvailability from frontend:");
    for (const z of pench.zones.core) {
        const avail = getZoneAvailability('pench', '2026-06-01', z.id, 'morning');
        console.log(`Core Zone ${z.id} (${z.gate}):`, avail.totalJeeps, "jeeps, status:", avail.status);
    }
    for (const z of pench.zones.buffer) {
        const avail = getZoneAvailability('pench', '2026-06-01', z.id, 'morning');
        console.log(`Buffer Zone ${z.id} (${z.gate}):`, avail.totalJeeps, "jeeps, status:", avail.status);
    }

    // 2. Check backend/app.py fallback generator
    console.log("\nChecking backend/app.py mappings...");
    const appPy = fs.readFileSync('backend/app.py', 'utf-8');
    const match = appPy.match(/elif park_id == '4': # Pench\s+zones = \[([^\]]+)\]/);
    if (!match) {
        throw new Error("Could not find Pench zones in backend/app.py");
    }
    
    // Parse the python list of tuples
    const pythonZonesMatch = [...match[1].matchAll(/\('([^']+)',\s*'([^']+)'\)/g)];
    
    const backendCoreZones = [];
    const backendBufferZones = [];
    
    for (const z of pythonZonesMatch) {
        const name = z[1].toLowerCase();
        const type = z[2];
        if (type === 'core') backendCoreZones.push(name);
        else if (type === 'buffer') backendBufferZones.push(name);
    }
    
    console.log("Backend Core Zones:", backendCoreZones);
    console.log("Backend Buffer Zones:", backendBufferZones);
    
    const coreMatch = JSON.stringify(coreZones.sort()) === JSON.stringify(backendCoreZones.sort());
    const bufferMatch = JSON.stringify(bufferZones.sort()) === JSON.stringify(backendBufferZones.sort());
    
    if (!coreMatch) console.error("Core zones mismatch!");
    else console.log("Core zones match successfully.");
    
    if (!bufferMatch) console.error("Buffer zones mismatch!");
    else console.log("Buffer zones match successfully.");

    if (coreMatch && bufferMatch) {
        console.log("\nQA TEST PASSED! All mappings match exactly.");
    } else {
        console.error("\nQA TEST FAILED!");
        process.exit(1);
    }
}

runQA().catch(console.error);
