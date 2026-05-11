
import json
import os

log_path = r"C:\Users\eyaha\.gemini\antigravity\brain\581bcfed-8569-4835-9ca8-a7b308cde73f\.system_generated\logs\overview.txt"

with open(log_path, 'r', encoding='utf-8') as f:
    for line_num, line in enumerate(f, 1):
        if line_num == 4875:
            data = json.loads(line)
            tool_calls = data.get("tool_calls", [])
            for call in tool_calls:
                target = call["args"]["TargetFile"]
                content = call["args"]["CodeContent"]
                # Clean up the path and content
                target = target.strip('"').replace('\\\\', '\\')
                # If content is a JSON string, it might have literal \n
                # But it's already a string in the dict.
                
                print(f"Restoring {target}")
                os.makedirs(os.path.dirname(target), exist_ok=True)
                with open(target, 'w', encoding='utf-8') as out:
                    out.write(content.strip('"').replace('\\n', '\n').replace('\\"', '"'))

        if line_num == 4878:
            data = json.loads(line)
            tool_calls = data.get("tool_calls", [])
            for call in tool_calls:
                target = call["args"]["TargetFile"]
                replacement = call["args"]["ReplacementContent"].strip('"').replace('\\n', '\n').replace('\\"', '"')
                target_content = call["args"]["TargetContent"].strip('"').replace('\\n', '\n').replace('\\"', '"')
                
                target = target.strip('"').replace('\\\\', '\\')
                print(f"Modifying {target}")
                
                with open(target, 'r', encoding='utf-8') as f_in:
                    file_content = f_in.read()
                
                new_content = file_content.replace(target_content, replacement)
                with open(target, 'w', encoding='utf-8') as f_out:
                    f_out.write(new_content)

        if line_num in [4879, 4880]:
            data = json.loads(line)
            tool_calls = data.get("tool_calls", [])
            for call in tool_calls:
                script = call["args"]["CommandLine"].strip('"').replace('\\\\', '\\').replace('\\n', '\n').replace('\\"', '"')
                script_name = f"script_{line_num}.ps1"
                print(f"Extracting script from line {line_num} to {script_name}")
                with open(script_name, 'w', encoding='utf-8') as ps:
                    ps.write(script)
