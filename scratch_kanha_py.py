import sys
import os

# Add the backend path to sys.path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
import app

def test_kanha():
    # parkId 2 is Kanha
    data = app.fallback_generator('2', '2026-05-24', 'morning')
    
    zone_ids_backend = [item['zoneId'] for item in data]
    
    print("Backend Zone IDs for Kanha:", zone_ids_backend)

if __name__ == '__main__':
    test_kanha()
