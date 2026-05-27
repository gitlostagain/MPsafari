import json
import re
import subprocess
import sys

def check_panna():
    print("--- Testing Panna (Park ID: 3) ---")
    
    # 1. Check app.py for Panna
    with open('backend/app.py', 'r', encoding='utf-8') as f:
        app_content = f.read()
    
    match = re.search(r"elif park_id == '3': # Panna.*?zones = \[(.*?)\]", app_content, re.DOTALL)
    if match:
        zones_str = match.group(1)
        print("app.py Panna zones:", zones_str)
    else:
        print("Could not find Panna logic in app.py")

    # 2. Check reserves.js
    with open('src/data/reserves.js', 'r', encoding='utf-8') as f:
        reserves_content = f.read()
        
    panna_block = re.search(r"id: 'panna',.*?zones: \{(.*?)\},.*?safariTypes", reserves_content, re.DOTALL)
    if panna_block:
        print("reserves.js Panna zones block:\n", panna_block.group(1).strip())
    else:
        print("Could not find Panna logic in reserves.js")

    safari = re.search(r"id: 'panna',.*?(safariTypes: \[\s*\{.*?\}\s*\])", reserves_content, re.DOTALL)
    if safari:
        print("reserves.js Panna safariTypes:\n", safari.group(1).strip())
        
    # Check for strange icons
    icon_check = re.search(r"id: 'panna',.*?icon: '(.*?)'", reserves_content, re.DOTALL)
    if icon_check:
        print("First icon found:", icon_check.group(1))

if __name__ == '__main__':
    check_panna()
