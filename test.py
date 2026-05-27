import urllib.request
import json

url = 'http://127.0.0.1:5000/api/availability?parkId=MUK&date=2026-05-30&shift=morning'
try:
    with urllib.request.urlopen(url) as response:
        data = json.loads(response.read().decode())
        zone_id = data['data'][0]['zoneId']
        print('Backend Response for MUK zoneId:', zone_id)
        with open('src/data/reserves.js', 'r', encoding='utf-8') as f:
            reserves_code = f.read()
            if f"id: '{zone_id}'" in reserves_code:
                print('SUCCESS: frontend perfectly maps to backend for MUK!')
            else:
                print('FAILED: frontend mapping mismatch for MUK')
except Exception as e:
    print('Failed to reach backend:', e)
