
import json

log_path = r"C:\Users\eyaha\.gemini\antigravity\brain\581bcfed-8569-4835-9ca8-a7b308cde73f\.system_generated\logs\overview.txt"

with open(log_path, 'r', encoding='utf-8') as f:
    for line_num, line in enumerate(f, 1):
        if "interface" in line:
            print(f"Found on line {line_num}")
            # print(line[:500]) # Print first 500 chars to see context
