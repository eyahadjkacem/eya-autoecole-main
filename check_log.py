
import json

log_path = r"C:\Users\eyaha\.gemini\antigravity\brain\581bcfed-8569-4835-9ca8-a7b308cde73f\.system_generated\logs\overview.txt"

with open(log_path, 'r', encoding='utf-8') as f:
    for line_num, line in enumerate(f, 1):
        if line_num in [4875, 4879, 4880]:
            print(f"Line {line_num} length: {len(line)}")
            if "<truncated" in line:
                print(f"Line {line_num} contains '<truncated'")
