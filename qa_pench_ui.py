import threading
import http.server
import socketserver
import time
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
        page.wait_for_timeout(1000)

        # Set date
        page.evaluate("document.getElementById('search-date').value = '2026-10-15';")
        
        # Select Pench reserve
        page.evaluate("""
            const selectWrapper = document.getElementById('custom-reserve-select-wrapper');
            selectWrapper.querySelector('.custom-select-display').click();
            setTimeout(() => {
                const options = document.querySelectorAll('.custom-select-option');
                options.forEach(opt => {
                    if (opt.dataset.value === 'pench') opt.click();
                });
            }, 100);
        """)
        
        page.wait_for_timeout(500)
        page.click('#search-submit-btn')
        page.wait_for_timeout(1500)
        
        # Verify rendered items in zones-grid
        rendered_zones = page.evaluate("""
            Array.from(document.querySelectorAll('#zones-grid .zone-card')).map(card => {
                let badge = card.querySelector('.zone-badge');
                let typeBadge = card.querySelector('.zone-type');
                let title = card.querySelector('.zone-title');
                return {
                    name: title ? title.innerText.trim() : null,
                    status: badge ? badge.innerText.trim() : null,
                    type: typeBadge ? typeBadge.innerText.trim() : null,
                };
            });
        """)
        
        print("Rendered Zones UI:", rendered_zones)
        browser.close()
finally:
    httpd.shutdown()
    httpd.server_close()
