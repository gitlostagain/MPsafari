import asyncio
from playwright.async_api import async_playwright
import json
import os
import threading
import http.server
import socketserver

PORT = 8001

def start_server():
    Handler = http.server.SimpleHTTPRequestHandler
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        httpd.serve_forever()

async def main():
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()
    
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        await page.goto(f'http://localhost:{PORT}/test_panna.html')
        await page.wait_for_function('window.testResult !== undefined')
        
        result = await page.evaluate('window.testResult')
        
        with open('panna_test_final.json', 'w', encoding='utf-8') as f:
            json.dump(result, f, indent=2)
            
        await browser.close()

asyncio.run(main())
