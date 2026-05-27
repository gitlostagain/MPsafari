import asyncio
from playwright.async_api import async_playwright
import json
import os

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        file_path = os.path.abspath('test_panna.html')
        await page.goto(f'file:///{file_path.replace(chr(92), "/")}')
        
        # Wait for window.testResult to be populated
        await page.wait_for_function('window.testResult !== undefined')
        
        result = await page.evaluate('window.testResult')
        
        print(json.dumps(result, indent=2))
        
        await browser.close()

asyncio.run(main())
