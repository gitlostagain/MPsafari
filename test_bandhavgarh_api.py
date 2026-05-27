import json
import urllib.request
from datetime import datetime, timedelta

def test_bandhavgarh():
    date_str = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
    url = f"http://127.0.0.1:5000/api/availability?park_id=1&date={date_str}&shift=Morning"
    
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            print(f"Status: {response.status}")
            
            zones = set()
            core_zones = set()
            buffer_zones = set()
            for date, date_data in data.items():
                for item in date_data:
                    zones.add(item['zone'])
                    if item['isCore']:
                        core_zones.add(item['zone'])
                    else:
                        buffer_zones.add(item['zone'])
            
            print("Generated Zones from API:", zones)
            print("Generated Core:", core_zones)
            print("Generated Buffer:", buffer_zones)
            
    except Exception as e:
        print(f"Error calling API: {e}")

test_bandhavgarh()
