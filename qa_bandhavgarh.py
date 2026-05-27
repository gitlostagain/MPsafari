import json
import os
import re
import sys

# Change standard output to utf-8
sys.stdout.reconfigure(encoding='utf-8')

app_path = r"C:\Users\swara\Documents\antigravity\noble-davinci\backend\app.py"
reserves_path = r"C:\Users\swara\Documents\antigravity\noble-davinci\src\data\reserves.js"

with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

# Look for bandhavgarh fallback zones
print("--- APP.PY BANDHAVGARH ---")
app_lines = app_content.split('\n')
for i, line in enumerate(app_lines):
    if "'bandhavgarh'" in line.lower() or '"bandhavgarh"' in line.lower() or 'bandhavgarh' in line.lower():
        print(f"Line {i}: {line.strip()}")
        # Print next 20 lines
        for j in range(1, 15):
            if i + j < len(app_lines):
                print(f"Line {i+j}: {app_lines[i+j].strip()}")
        break

print("\n--- RESERVES.JS BANDHAVGARH ---")
with open(reserves_path, "r", encoding="utf-8") as f:
    reserves_content = f.read()

res_lines = reserves_content.split('\n')
for i, line in enumerate(res_lines):
    if "'bandhavgarh'" in line.lower() or '"bandhavgarh"' in line.lower() or 'bandhavgarh' in line.lower():
        print(f"Line {i}: {line.strip()}")
        for j in range(1, 70):
            if i + j < len(res_lines):
                print(f"Line {i+j}: {res_lines[i+j].strip()}")
        break
