import json
import glob
import re

transcripts = glob.glob(r'C:\Users\swara\.gemini\antigravity\brain\*\.system_generated\logs\transcript.jsonl')

def search():
    for t in transcripts:
        with open(t, 'r', encoding='utf-8', errors='ignore') as f:
            for line in f:
                if 'S.No.' in line and 'Park Name' in line and 'renderAvailabilityGrid' in line:
                    try:
                        data = json.loads(line)
                        if 'tool_calls' in data:
                            for tc in data['tool_calls']:
                                args = tc.get('arguments', {})
                                if 'ReplacementChunks' in args:
                                    for chunk in args['ReplacementChunks']:
                                        if 'S.No.' in chunk['ReplacementContent']:
                                            with open('found_table_code.txt', 'w', encoding='utf-8') as out:
                                                out.write(chunk['ReplacementContent'])
                                            print(f"FOUND IN {t} (ReplacementChunks)")
                                            return
                                if 'CodeContent' in args:
                                    if 'S.No.' in args['CodeContent']:
                                        with open('found_table_code.txt', 'w', encoding='utf-8') as out:
                                            out.write(args['CodeContent'])
                                        print(f"FOUND IN {t} (CodeContent)")
                                        return
                        if 'content' in data:
                            if 'S.No.' in data['content']:
                                with open('found_table_code.txt', 'w', encoding='utf-8') as out:
                                    out.write(data['content'])
                                print(f"FOUND IN {t} (Content)")
                                return
                    except Exception as e:
                        print("Error parsing", e)

search()
print("Done")
