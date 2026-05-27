import json
import glob
import re

transcripts = glob.glob(r'C:\Users\swara\.gemini\antigravity\brain\4423a2ee-0c5b-4355-b44f-e2703796ef08\.system_generated\logs\transcript.jsonl')

for t in transcripts:
    with open(t, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            if 'SAFARI BOOKING \u2014 Component Styles' in line or 'SAFARI BOOKING' in line:
                try:
                    data = json.loads(line)
                    # Let's check tool calls for write_to_file
                    if 'tool_calls' in data:
                        for tc in data['tool_calls']:
                            if tc['function']['name'] == 'default_api:write_to_file':
                                args = tc['arguments']
                                if 'components.css' in args.get('TargetFile', ''):
                                    with open('recovered_components.css', 'w', encoding='utf-8') as out:
                                        out.write(args['CodeContent'])
                                    print("RECOVERED components.css via write_to_file!")
                                    exit(0)
                    
                    # Or maybe in a replace_file_content chunk?
                    # Or maybe the file was just in the raw content
                    if 'content' in data and 'components.css' in data['content']:
                        print("Found in content, might be a markdown block.")
                        # We can try to extract code blocks
                except Exception as e:
                    pass

print("Trying backup search...")
# backup search: just look for the first write_to_file of components.css
for t in transcripts:
    with open(t, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            if 'components.css' in line:
                try:
                    data = json.loads(line)
                    if 'tool_calls' in data:
                        for tc in data['tool_calls']:
                            if tc['function']['name'] == 'default_api:write_to_file':
                                args = tc['arguments']
                                if 'components.css' in args.get('TargetFile', ''):
                                    with open('recovered_components.css', 'w', encoding='utf-8') as out:
                                        out.write(args['CodeContent'])
                                    print("RECOVERED components.css via backup search!")
                                    exit(0)
                except:
                    pass
