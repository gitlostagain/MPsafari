from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_viewport_size({"width": 1440, "height": 1080})
        
        # Capture console and page errors
        page.on("console", lambda msg: print(f"Browser console: {msg.type}: {msg.text}"))
        page.on("pageerror", lambda err: print(f"Browser error: {err}"))
        
        try:
            print("Navigating to http://localhost:8000...")
            page.goto('http://localhost:8000')
            page.wait_for_timeout(2000)
            
            print("Selecting 'bandhavgarh' from dropdown...")
            page.select_option('#search-reserve', 'bandhavgarh')
            page.wait_for_timeout(500)
            
            print("Submitting search form directly...")
            submit_btn = page.locator('#search-submit-btn')
            submit_btn.click()
            
            print("Waiting for .data-node to appear...")
            page.wait_for_selector('.data-node', timeout=5000)
            
            # Wait for CSS animations to complete
            page.wait_for_timeout(1000)
            
            # Scroll down to make sure results are fully visible
            page.evaluate("window.scrollBy(0, 500)")
            page.wait_for_timeout(500)
            
            screenshot_path = 'C:\\Users\\swara\\.gemini\\antigravity\\brain\\4423a2ee-0c5b-4355-b44f-e2703796ef08\\futuristic_ui_screenshot.png'
            page.screenshot(path=screenshot_path, full_page=True)
            print(f"Success! Saved to {screenshot_path}")
            
        except Exception as e:
            print(f"Error: {e}")
            page.screenshot(path='C:\\Users\\swara\\.gemini\\antigravity\\brain\\4423a2ee-0c5b-4355-b44f-e2703796ef08\\error_screenshot.png', full_page=True)
            
        finally:
            browser.close()
            print("Done!")

if __name__ == '__main__':
    run()
