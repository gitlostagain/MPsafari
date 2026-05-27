with open('backend/app.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()
for i, line in enumerate(lines):
    if 'if park_id == 5' in line.lower() or 'if str(park_id) == "5"' in line.lower() or 'if int(park_id) == 5' in line.lower() or 'elif park_id == 5' in line.lower():
        start = max(0, i-2)
        end = min(len(lines), i+80)
        print("".join(lines[start:end]))
        break
