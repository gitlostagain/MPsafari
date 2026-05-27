import threading
import http.server
import socketserver
import subprocess
import time
import sys
from playwright.sync_api import sync_playwright

FRONTEND_PORT = 8089
BACKEND_PORT = 5000

def start_backend():
    return subprocess.Popen([sys.executable, "backend/app.py"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)

def start_frontend():
    Handler = http.server.SimpleHTTPRequestHandler
    httpd = socketserver.TCPServer(("", FRONTEND_PORT), Handler)
    thread = threading.Thread(target=httpd.serve_forever)
    thread.daemon = True
    thread.start()
    return httpd

if __name__ == "__main__":
    print("Starting backend...")
    backend_proc = start_backend()
    time.sleep(3) # Wait for backend
    
    print("Starting frontend...")
    frontend_httpd = start_frontend()
    time.sleep(1)
    
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            
            print("Navigating to index...")
            page.goto(f'http://localhost:{FRONTEND_PORT}/index.html')
            page.wait_for_timeout(2000)
            
            print("Selecting 'sanjay-dubri'...")
            page.select_option('#search-reserve', 'sanjay-dubri')
            page.evaluate("document.getElementById('search-date').value = '2026-05-24'")
            page.click('#search-submit-btn')
            
            print("Waiting for results...")
            page.wait_for_selector('.zone-table-row', timeout=10000)
            page.wait_for_timeout(2000)
            
            zones = page.evaluate("""() => {
                const rows = document.querySelectorAll('.zone-table-row');
                return Array.from(rows).map(row => {
                    const name = row.querySelector('.zone-name').textContent.trim();
                    const type = row.querySelector('.zone-type-badge').textContent.trim();
                    return { name, type };
                });
            }""")
            
            print("Rendered Zones in Table:")
            for z in zones:
                print(f" - {z['name']} ({z['type']})")
                
            browser.close()
    except Exception as e:
        print(f"Test failed: {e}")
    finally:
        print("Cleaning up...")
        backend_proc.terminate()
        frontend_httpd.shutdown()
        frontend_httpd.server_close()
