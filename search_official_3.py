import json
import glob

transcripts = glob.glob(r'C:\Users\swara\.gemini\antigravity\brain\*\.system_generated\logs\transcript.jsonl')

for t in transcripts:
    with open(t, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            if 'Park Name' in line and 'S.No.' in line:
                try:
                    data = json.loads(line)
                    if 'tool_calls' in data:
                        for tc in data['tool_calls']:
                            args = tc.get('arguments', {})
                            
                            # Check replace_file_content or multi_replace
                            if 'ReplacementChunks' in args:
                                for chunk in args['ReplacementChunks']:
                                    cc = chunk.get('ReplacementContent', '')
                                    if 'S.No.' in cc and 'Park Name' in cc and 'function' in cc:
                                        with open('found_table_code.txt', 'w', encoding='utf-8') as out:
                                            out.write(cc)
                                        print(f"FOUND IN {t} (ReplacementChunks)")
                                        exit(0)
                            
                            # Check write_to_file
                            if 'CodeContent' in args:
                                cc = args['CodeContent']
                                if 'S.No.' in cc and 'Park Name' in cc and 'function' in cc:
                                    with open('found_table_code.txt', 'w', encoding='utf-8') as out:
                                        out.write(cc)
                                    print(f"FOUND IN {t} (CodeContent)")
                                    exit(0)
                except:
                    pass

print("Not found.")
