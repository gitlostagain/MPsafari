import json
import re

def run_qa():
    print("Starting QA for Pench...")

    # Load reserves.js (we need to extract the JS object, or we can use regex, or better: just write a simple parser for reserves)
    with open('src/data/reserves.js', 'r', encoding='utf-8') as f:
        js_content = f.read()

    # Extract pench block
    pench_match = re.search(r"id:\s*'pench'(.*?)highlights:", js_content, re.DOTALL)
    if not pench_match:
        raise Exception("Pench reserve not found in reserves.js")

    pench_text = pench_match.group(1)
    
    # Extract zones
    core_match = re.search(r"core:\s*\[(.*?)\]", pench_text, re.DOTALL)
    buffer_match = re.search(r"buffer:\s*\[(.*?)\]", pench_text, re.DOTALL)
    
    ui_core_zones = re.findall(r"id:\s*'([^']+)'", core_match.group(1))
    ui_buffer_zones = re.findall(r"id:\s*'([^']+)'", buffer_match.group(1))

    print("UI Core Zones:", ui_core_zones)
    print("UI Buffer Zones:", ui_buffer_zones)

    # Load app.py
    with open('backend/app.py', 'r', encoding='utf-8') as f:
        app_py = f.read()

    # Check backend/app.py fallback generator
    print("\nChecking backend/app.py mappings...")
    match = re.search(r"elif park_id == '4': # Pench\s+zones = \[([^\]]+)\]", app_py)
    if not match:
        raise Exception("Could not find Pench zones in backend/app.py")

    # Parse the python list of tuples
    python_zones_match = re.findall(r"\('([^']+)',\s*'([^']+)'\)", match.group(1))
    
    backend_core_zones = []
    backend_buffer_zones = []
    
    for name, ztype in python_zones_match:
        name_lower = name.lower()
        if ztype == 'core':
            backend_core_zones.append(name_lower)
        elif ztype == 'buffer':
            backend_buffer_zones.append(name_lower)

    print("Backend Core Zones:", backend_core_zones)
    print("Backend Buffer Zones:", backend_buffer_zones)

    core_match_res = sorted(ui_core_zones) == sorted(backend_core_zones)
    buffer_match_res = sorted(ui_buffer_zones) == sorted(backend_buffer_zones)
    
    if not core_match_res:
        print("Core zones mismatch!")
    else:
        print("Core zones match successfully.")
        
    if not buffer_match_res:
        print("Buffer zones mismatch!")
    else:
        print("Buffer zones match successfully.")

    if core_match_res and buffer_match_res:
        print("\nQA TEST PASSED! All mappings match exactly.")
    else:
        print("\nQA TEST FAILED!")
        exit(1)

if __name__ == '__main__':
    run_qa()
