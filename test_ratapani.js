import { getReserveAvailability } from './src/data/availability.js';
import { reserves } from './src/data/reserves.js';

async function test() {
  const reserveId = 'ratapani';
  const r = reserves.find(x => x.id === reserveId);
  console.log("Reserves mapping for", reserveId);
  console.log("Core:", r.zones.core.map(z => z.id));
  console.log("Buffer:", r.zones.buffer.map(z => z.id));

  console.log("\nCalling mock API generator...");
  const data = await getReserveAvailability(reserveId, '2026-06-15', 'Morning');
  console.log(JSON.stringify(data, null, 2));
}

test();
