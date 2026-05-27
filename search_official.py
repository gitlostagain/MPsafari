import json
import glob

transcripts = glob.glob(r'C:\Users\swara\.gemini\antigravity\brain\*\.system_generated\logs\transcript.jsonl')

for t in transcripts:
    with open(t, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            if 'how official site display us we hhave implemented that' in line:
                pass
            if 'mponline-table' in line or 'S.No.' in line or 'Park Name' in line:
                try:
                    data = json.loads(line)
                    content = str(data)
                    if 'renderAvailabilityGrid' in content:
                        print(f"FOUND IN {t}")
                        # dump the tool calls or content
                        if 'tool_calls' in data:
                            for tc in data['tool_calls']:
                                if 'CodeContent' in tc.get('arguments', {}):
                                    cc = tc['arguments']['CodeContent']
                                    if 'renderAvailabilityGrid' in cc:
                                        print("FOUND ORIGINAL MAIN.JS (or snippet)!")
                                        with open('recovered_main.js', 'w', encoding='utf-8') as out:
                                            out.write(cc)
                                        exit(0)
                        if 'ReplacementChunks' in str(data):
                            print("FOUND IN REPLACEMENT CHUNKS")
                            with open('recovered_chunks.json', 'w', encoding='utf-8') as out:
                                json.dump(data, out)
                            exit(0)
                except Exception as e:
                    pass
