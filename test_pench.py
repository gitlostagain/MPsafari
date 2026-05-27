import threading
import http.server
import socketserver
import json
from playwright.sync_api import sync_playwright

Handler = http.server.SimpleHTTPRequestHandler
httpd = socketserver.TCPServer(("", 0), Handler)
PORT = httpd.server_address[1]

# Start server in a background thread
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
            
            // reserves might be an array
            const pench = Array.isArray(reservesMod.reserves) 
                ? reservesMod.reserves.find(r => r.id === 'pench') 
                : reservesMod.reserves.pench;
            
            const results = {
                reserve: pench,
                tests: []
            };
            
            // Check core zones and generate availability
            if (pench && pench.zones && pench.zones.core) {
                for (let z of pench.zones.core) {
                    const morning = availMod.getZoneAvailability('pench', '2023-11-01', z.id, 'morning');
                    const evening = availMod.getZoneAvailability('pench', '2023-11-01', z.id, 'evening');
                    results.tests.push({ zone: z.id, shift: 'morning', data: morning });
                    results.tests.push({ zone: z.id, shift: 'evening', data: evening });
                }
            }
            if (pench && pench.zones && pench.zones.buffer) {
                for (let z of pench.zones.buffer) {
                    const morning = availMod.getZoneAvailability('pench', '2023-11-01', z.id, 'morning');
                    results.tests.push({ zone: z.id, shift: 'morning', data: morning });
                }
            }
            return results;
        }""")
        
        # print just the JSON output so we can capture it easily
        with open('test_results.json', 'w') as f:
            json.dump(result, f, indent=2)
            
        browser.close()
finally:
    httpd.shutdown()
    httpd.server_close()
