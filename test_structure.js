import { reserves } from './src/data/reserves.js';

function test() {
  const reserveId = 'ratapani';
  const r = reserves.find(x => x.id === reserveId);
  console.log("Testing Ratapani UI Data...");

  console.log("Core zones:", r.zones.core);
  console.log("Buffer zones:", r.zones.buffer);
  
  if (r.pricing && r.pricing.indian && r.pricing.foreign) {
    console.log("Pricing is robust:", r.pricing);
  } else {
    console.log("Pricing missing or incomplete.");
  }
  
  let gatesValid = true;
  r.zones.core.forEach(z => {
      if(!z.gate) {
          gatesValid = false;
          console.log("Missing gate in core:", z.name);
      }
  });
  r.zones.buffer.forEach(z => {
      if(!z.gate) {
          gatesValid = false;
          console.log("Missing gate in buffer:", z.name);
      }
  });
  
  if(gatesValid) {
      console.log("All zones have gates.");
  }
}

test();
