import re
import json

try:
    with open('src/data/reserves.js', encoding='utf-8') as f:
        reserves_data = f.read()
    
    with open('src/data/availability.js', encoding='utf-8') as f:
        availability_data = f.read()

    result = {}

    idx = reserves_data.find("'sanjay-dubri'")
    if idx == -1:
        idx = reserves_data.find('"sanjay-dubri"')
    if idx != -1:
        start = max(0, idx - 50)
        end = min(len(reserves_data), idx + 2000)
        result['reserves'] = reserves_data[start:end]
    else:
        result['reserves'] = "Not found"

    idx2 = availability_data.find("'sanjay-dubri'")
    if idx2 == -1:
        idx2 = availability_data.find('"sanjay-dubri"')
    if idx2 != -1:
        start = max(0, idx2 - 50)
        end = min(len(availability_data), idx2 + 2000)
        result['availability'] = availability_data[start:end]
    else:
        result['availability'] = "Not found"

    with open('sanjay_output.json', 'w', encoding='utf-8') as f:
        json.dump(result, f, indent=2)

except Exception as e:
    with open('sanjay_output.json', 'w', encoding='utf-8') as f:
        json.dump({"error": str(e)}, f)
