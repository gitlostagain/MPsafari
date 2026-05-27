import re

with open('src/data/reserves.js', 'r', encoding='utf-8') as f:
    data = f.read()

# Find Satpura block
satpura_match = re.search(r"id:\s*'satpura'([\s\S]*?)id:\s*'sanjay-dubri'", data, re.DOTALL)

if satpura_match:
    satpura_data = satpura_match.group(1)
    
    # Extract zones
    core_match = re.search(r"core:\s*\[(.*?)\]", satpura_data, re.DOTALL)
    buffer_match = re.search(r"buffer:\s*\[(.*?)\]", satpura_data, re.DOTALL)
    
    core_zones = re.findall(r"name:\s*'([^']+)'", core_match.group(1)) if core_match else []
    buffer_zones = re.findall(r"name:\s*'([^']+)'", buffer_match.group(1)) if buffer_match else []
    
    print("UI DATA ZONES (src/data/reserves.js):")
    print(f"Core: {core_zones}")
    print(f"Buffer: {buffer_zones}")
    
    # Check pricing and safari types
    pricing_match = re.search(r"pricing:\s*{(.*?)}", satpura_data, re.DOTALL)
    if pricing_match:
        print(f"\nPricing configuration found:\n{pricing_match.group(1).strip()}")
        
    safari_match = re.search(r"safariTypes:\s*\[(.*?)\]", satpura_data, re.DOTALL)
    if safari_match:
        print(f"\nSafari types found:\n{safari_match.group(1).strip()}")

with open('backend/app.py', 'r', encoding='utf-8') as f:
    app_data = f.read()

app_match = re.search(r"elif park_id == '5':.*?zones = \[(.*?)\]", app_data, re.DOTALL)
if app_match:
    zones_str = app_match.group(1)
    # e.g. ('Madhai', 'core'), ('Churna', 'core')
    backend_zones = re.findall(r"\('([^']+)',\s*'([^']+)'\)", zones_str)
    
    b_core = [z[0] for z in backend_zones if z[1] == 'core']
    b_buffer = [z[0] for z in backend_zones if z[1] == 'buffer']
    
    print("\nBACKEND DATA ZONES (backend/app.py):")
    print(f"Core: {b_core}")
    print(f"Buffer: {b_buffer}")
    
    # QA verification
    print("\n--- QA Verification ---")
    inconsistencies = []
    
    for z in core_zones:
        if z not in b_core:
            inconsistencies.append(f"Missing core zone in backend/app.py: {z}")
    for z in buffer_zones:
        if z not in b_buffer:
            inconsistencies.append(f"Missing buffer zone in backend/app.py: {z}")
            
    for z in b_core:
        if z not in core_zones:
            inconsistencies.append(f"Extra core zone in backend/app.py not in UI: {z}")
    for z in b_buffer:
        if z not in buffer_zones:
            inconsistencies.append(f"Extra buffer zone in backend/app.py not in UI: {z}")
            
    if inconsistencies:
        print("INCONSISTENCIES FOUND:")
        for inc in inconsistencies:
            print("- " + inc)
    else:
        print("ALL ZONES MATCH PERFECTLY.")
