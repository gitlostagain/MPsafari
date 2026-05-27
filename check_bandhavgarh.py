import json
import urllib.request
import re
import sys

# Get app.py zones
sys.path.append('backend')
try:
    from app import fallback_generator
    data = fallback_generator('1', '2026-06-01', 'morning')
    print("Backend Zones:")
    for d in data:
        print(f"  {d['zoneName']} ({d['zoneId']}) - Core: {d['isCore']}")
except Exception as e:
    print("Error:", e)

print("\nFrontend Zones:")
try:
    with open('src/data/reserves.js', 'r', encoding='utf-8') as f:
        content = f.read()
        
    # We can parse the reserves array but it's JS, so we will use regex
    match = re.search(r"id: 'bandhavgarh',\s*parkId: '1',.*?(?=\n\s*// ─)", content, re.DOTALL)
    if match:
        reserve_data = match.group(0)
        core_zones = re.findall(r"core:\s*\[(.*?)\]", reserve_data, re.DOTALL)[0]
        buffer_zones = re.findall(r"buffer:\s*\[(.*?)\]", reserve_data, re.DOTALL)[0]
        
        print("  Core:")
        for z in re.findall(r"name:\s*'([^']+)'", core_zones):
            print("    ", z)
            
        print("  Buffer:")
        for z in re.findall(r"name:\s*'([^']+)'", buffer_zones):
            print("    ", z)
except Exception as e:
    print("Error reading frontend:", e)
