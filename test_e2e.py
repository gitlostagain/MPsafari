import requests
import json
import time

def run_tests():
    print("Running E2E Sanity Checks...")
    
    # Wait a moment for Flask to be ready if it was just started
    time.sleep(2)
    
    # Test 1: June 6th availability (Should NOT be blocked by monsoon)
    print("\n[Test 1] Checking June 6th Availability (Should be open)")
    try:
        res = requests.get('http://127.0.0.1:5000/api/availability?parkId=1&date=2026-06-06&shift=morning', timeout=30)
        
        if res.status_code == 200:
            data = res.json()
            if 'data' in data:
                print("✅ PASS: Successfully fetched data for June 6th.")
                print(f"   Zones found: {len(data['data'])}")
            else:
                print("❌ FAIL: Backend returned 200 but no 'data' payload.")
                print(data)
        elif res.status_code == 503:
            print("⚠️ WARNING: MPOnline is down (503). This is a third-party issue, not a monsoon date logic bug.")
        else:
            print(f"❌ FAIL: Unexpected status code {res.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ FAIL: Connection Error: {e}")
        
    print("\nE2E Test Suite Completed.")

if __name__ == '__main__':
    run_tests()
