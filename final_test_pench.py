import threading
import http.server
import socketserver
import json
from playwright.sync_api import sync_playwright

Handler = http.server.SimpleHTTPRequestHandler
httpd = socketserver.TCPServer(("", 0), Handler)
PORT = httpd.server_address[1]

thread = threading.Thread(target=httpd.serve_forever)
thread.daemon = True
thread.start()

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto(f'http://localhost:{PORT}/index.html')
        page.wait_for_timeout(2000)
        
        result = page.evaluate("""async () => {
            const reservesMod = await import('/src/data/reserves.js');
            const availMod = await import('/src/data/availability.js');
            
            // Validate Pench
            const reservesArray = Array.isArray(reservesMod.reserves) ? reservesMod.reserves : Object.values(reservesMod.reserves);
            const pench = reservesArray.find(r => r.id === 'pench');
            
            const results = {
                status: 'success',
                reserveName: pench.name,
                parkId: pench.parkId,
                pricing: pench.pricing,
                zones: {
                    core: pench.zones.core,
                    buffer: pench.zones.buffer
                },
                availabilityTest: []
            };
            
            // Test getReserveAvailability for a specific date
            const availData = await availMod.getReserveAvailability('pench', '2026-10-15', 'morning');
            
            availData.forEach(avail => {
                const isCore = pench.zones.core.some(z => z.id === avail.zoneId);
                const zoneInfo = [...pench.zones.core, ...pench.zones.buffer].find(z => z.id === avail.zoneId);
                results.availabilityTest.push({
                    zoneId: avail.zoneId,
                    zoneName: avail.zoneName,
                    type: avail.type,
                    inferredIsCore: isCore,
                    gate: zoneInfo ? zoneInfo.gate : 'Unknown',
                    totalJeeps: avail.totalJeeps,
                    availableJeeps: avail.availableJeeps,
                    status: avail.status
                });
            });
            
            return results;
        }""")
        
        with open('final_test_pench.json', 'w') as f:
            json.dump(result, f, indent=2)
            
        browser.close()
finally:
    httpd.shutdown()
    httpd.server_close()
