from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_viewport_size({"width": 1440, "height": 1080})
        
        page.on("console", lambda msg: print(f"Browser console: {msg.type}: {msg.text}"))
        
        try:
            print("Navigating to http://localhost:8000...")
            page.goto('http://localhost:8000')
            page.wait_for_timeout(2000)
            
            print("Selecting 'bandhavgarh'...")
            page.select_option('#search-reserve', 'bandhavgarh')
            page.wait_for_timeout(500)
            
            print("Submitting search...")
            submit_btn = page.locator('#search-submit-btn')
            submit_btn.click()
            
            print("Waiting for network...")
            page.wait_for_timeout(3000)
            
            # Fetch all rows from the table
            print("Scraping table rows...")
            rows = page.locator('tbody tr')
            count = rows.count()
            print(f"Found {count} rows in the table.")
            
            for i in range(count):
                row = rows.nth(i)
                cells = row.locator('td')
                if cells.count() > 0:
                    zone_name = cells.nth(0).inner_text().strip()
                    zone_type = cells.nth(1).inner_text().strip()
                    status = cells.nth(2).inner_text().strip()
                    capacity = cells.nth(3).inner_text().strip()
                    print(f"Row {i}: Zone={zone_name}, Type={zone_type}, Status={status}, Capacity={capacity}")
                    
        except Exception as e:
            print(f"Error: {e}")
            
        finally:
            browser.close()

if __name__ == '__main__':
    run()
