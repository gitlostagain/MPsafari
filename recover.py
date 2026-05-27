import json
import glob
import re

transcripts = glob.glob(r'C:\Users\swara\.gemini\antigravity\brain\*\.system_generated\logs\transcript.jsonl')

for t in transcripts:
    with open(t, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            if 'SAFARI BOOKING \u2014 Component Styles' in line or 'SAFARI BOOKING' in line:
                try:
                    data = json.loads(line)
                    # Look inside tool_calls or content
                    content = str(data)
                    if 'components.css' in content:
                        print(f"Found something in {t}")
                        
                        # Find the actual text content being written or returned
                        if 'tool_calls' in data:
                            for tc in data['tool_calls']:
                                if 'CodeContent' in tc.get('arguments', {}):
                                    cc = tc['arguments']['CodeContent']
                                    if 'SAFARI BOOKING' in cc:
                                        print("FOUND ORIGINAL CODECONTENT!")
                                        with open('recovered_components.css', 'w', encoding='utf-8') as out:
                                            out.write(cc)
                                        print("Saved to recovered_components.css")
                                        exit(0)
                        
                except Exception as e:
                    pass
