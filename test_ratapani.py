import re
import sys

# Change standard output encoding
sys.stdout.reconfigure(encoding='utf-8')

with open('src/data/reserves.js', encoding='utf-8') as f:
    reserves_data = f.read()

# Find the block for ratapani
match = re.search(r"id:\s*'ratapani'[\s\S]*?highlights:\s*\[[\s\S]*?\]\s*,?\s*\}", reserves_data)
if match:
    block = match.group(0)
    print("Found Ratapani block:")
    print("---")
    print(block)
    print("---")
    
    # Check fields
    fields_to_check = ['parkId', 'name', 'status', 'pricing', 'zones', 'safariTypes', 'timings']
    for field in fields_to_check:
        if re.search(rf"{field}:", block):
            print(f"[PASS] {field} is present.")
        else:
            print(f"[FAIL] {field} is missing.")
            
    # Check core and buffer zones
    if 'core:' in block:
        print("[PASS] core zones present.")
    if 'buffer:' in block:
        print("[PASS] buffer zones present.")
        
    # Gates check
    gates = re.findall(r"gate:\s*'([^']+)'", block)
    if gates:
        print(f"[PASS] Gates found: {gates}")
    else:
        print("[FAIL] No gates found.")
        
    # Pricing check
    pricing_match = re.search(r"pricing:\s*(\{.*?\})", block, re.DOTALL)
    if pricing_match:
        print(f"[PASS] Pricing found")
    else:
        print("[FAIL] Pricing not found")

else:
    print("Ratapani block not found in reserves.js")

with open('src/data/availability.js', encoding='utf-8') as f:
    avail_data = f.read()
    if "export function getZoneAvailability" in avail_data:
        print("[PASS] getZoneAvailability function exists.")
    if "export async function getReserveAvailability" in avail_data:
        print("[PASS] getReserveAvailability function exists.")
