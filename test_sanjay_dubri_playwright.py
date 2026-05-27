import threading
import http.server
import socketserver
import json
import sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

PORT = 8083

Handler = http.server.SimpleHTTPRequestHandler
httpd = socketserver.TCPServer(("", PORT), Handler)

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
            const availMod = await import('/src/data/availability.js');
            return availMod.getZoneAvailability('sanjay-dubri', '2026-11-01', 'koilari', 'morning');
        }""")
        
        print(json.dumps(result, indent=2))
        browser.close()
except Exception as e:
    print(f"Error: {e}")
finally:
    httpd.shutdown()
    httpd.server_close()
