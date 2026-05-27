import asyncio
from playwright.async_api import async_playwright
import json

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        # Load reserves.js
        with open('src/data/reserves.js', encoding='utf-8') as f:
            res_js = f.read()
        # Remove export keyword
        res_js = res_js.replace('export const reserves', 'window.reserves')
        res_js = res_js.replace('export const recentAlerts', 'window.recentAlerts')
        
        # Load availability.js
        with open('src/data/availability.js', encoding='utf-8') as f:
            avail_js = f.read()
        avail_js = avail_js.replace('export function generateAvailability', 'window.generateAvailability = function')
        avail_js = avail_js.replace('export const', 'window.availConsts = ')
        
        await page.add_script_tag(content=res_js)
        await page.add_script_tag(content=avail_js)
        
        res = await page.evaluate('''() => {
            const panna = window.reserves ? window.reserves.find(r => r.id === 'panna') : null;
            const avail = window.generateAvailability ? window.generateAvailability('panna', '2026-05-24') : null;
            return { panna, avail };
        }''')
        
        print("--- PANNA UI DATA ---")
        print(json.dumps(res['panna'], indent=2))
        print("--- PANNA AVAILABILITY DATA ---")
        print(json.dumps(res['avail'], indent=2))
        
        await browser.close()

asyncio.run(main())
