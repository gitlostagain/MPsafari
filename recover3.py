import os

history_dir = os.path.expandvars(r"%APPDATA%\Code\User\History")

for root, _, files in os.walk(history_dir):
    for f in files:
        path = os.path.join(root, f)
        try:
            with open(path, 'r', encoding='utf-8', errors='ignore') as file:
                content = file.read()
                if '.availability-section {' in content and 'SAFARI BOOKING' in content:
                    print(f"FOUND IN {path}")
                    with open('found_css.txt', 'w', encoding='utf-8') as out:
                        out.write(content)
        except:
            pass

print("Search complete.")
