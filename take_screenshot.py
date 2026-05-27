from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto("http://localhost:8000")
        time.sleep(2)  # wait for animations and render
        
        # Take a screenshot
        page.screenshot(path="C:\\Users\\swara\\.gemini\\antigravity\\brain\\4423a2ee-0c5b-4355-b44f-e2703796ef08\\ui_test.png", full_page=True)
        
        # Click a reserve to trigger availability render
        page.locator(".reserve-card").first.click()
        time.sleep(2)
        
        page.screenshot(path="C:\\Users\\swara\\.gemini\\antigravity\\brain\\4423a2ee-0c5b-4355-b44f-e2703796ef08\\ui_test_clicked.png", full_page=True)
        
        browser.close()

if __name__ == "__main__":
    run()
