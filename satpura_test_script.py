import re
import json

with open('src/data/reserves.js', 'r', encoding='utf-8') as f:
    js_content = f.read()

def get_reserves_js_zones():
    # Find Satpura block
    start_idx = js_content.find("id: 'satpura',")
    if start_idx == -1: return None
    end_idx = js_content.find("id:", start_idx + 20)
    
    satpura_block = js_content[start_idx:end_idx]
    
    core_match = re.search(r'core:\s*\[(.*?)\]', satpura_block, re.DOTALL)
    buffer_match = re.search(r'buffer:\s*\[(.*?)\]', satpura_block, re.DOTALL)
    
    core_zones = []
    if core_match:
        core_zones = re.findall(r"id:\s*'([^']+)'", core_match.group(1))
        
    buffer_zones = []
    if buffer_match:
        buffer_zones = re.findall(r"id:\s*'([^']+)'", buffer_match.group(1))
        
    return {"core": core_zones, "buffer": buffer_zones}

print("Frontend JS zones for Satpura:", get_reserves_js_zones())

with open('backend/app.py', 'r', encoding='utf-8') as f:
    app_py_content = f.read()

def get_app_py_zones():
    # Find park_id == '5'
    start_idx = app_py_content.find("elif park_id == '5':")
    if start_idx == -1: return None
    end_idx = app_py_content.find("elif park_id ==", start_idx + 20)
    
    block = app_py_content[start_idx:end_idx]
    
    # parse the zones list
    # zones = [('Madhai', 'core'), ('Churna', 'core'), ('Pachmarhi', 'core'), ('Parsapani', 'buffer')]
    zones_match = re.search(r'zones\s*=\s*\[(.*?)\]', block)
    zones = []
    if zones_match:
        items = re.findall(r"\('([^']+)',\s*'([^']+)'\)", zones_match.group(1))
        for z in items:
            zones.append((z[0].lower().replace(" ", "-"), z[1]))
    return zones

print("Backend python zones for Satpura:", get_app_py_zones())
