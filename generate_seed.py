import json
import re

def main():
    with open('script.js', 'r', encoding='utf-8') as f:
        content = f.read()

    # Extract DRESSES array
    match = re.search(r'const DRESSES = (\[.*?\]);', content, re.DOTALL)
    if not match:
        print("Could not find DRESSES")
        return

    dresses_str = match.group(1)
    
    # Very rudimentary JS object to JSON conversion (fixing missing quotes on keys)
    dresses_str = re.sub(r'([{,]\s*)([a-zA-Z0-9_]+)(\s*:)', r'\1"\2"\3', dresses_str)
    # Fix single quotes
    dresses_str = dresses_str.replace("'", '"')
    # Fix trailing commas
    dresses_str = re.sub(r',\s*([\]}])', r'\1', dresses_str)

    try:
        dresses = json.loads(dresses_str)
    except Exception as e:
        print("Failed to parse JSON", e)
        # fallback string manipulation or just write a node script
        return

if __name__ == '__main__':
    main()
