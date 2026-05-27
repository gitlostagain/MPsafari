import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
import app
import json

def test_kanha():
    data = app.fallback_generator('2', '2026-05-24', 'morning')
    for z in data:
        print(json.dumps({
            "zoneId": z['zoneId'],
            "isCore": z['isCore'],
            "totalJeeps": z['totalJeeps'],
            "status": z['status']
        }))

if __name__ == '__main__':
    test_kanha()
