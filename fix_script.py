import os
import glob

replacements = {
    'ðŸ””': '🔔',
    'ðŸ‘‹': '👋',
    'ðŸ‘ ': '👁️',
    'ðŸ™ˆ': '🙈',
    'ðŸŽ‰': '🎉',
    'ðŸ“ ': '📍',
    'ðŸšš': '🚚',
    'ðŸ’³': '💳',
    'ðŸ“±': '📱',
    'ðŸ’µ': '💵',
    'ðŸ”’': '🔒',
    'â‚¹': '₹',
    'â€”': '—',
    'â€“': '–',
    'âš¡': '⚡',
    'âœ…': '✅',
    'â†©ï¸ ': '↩️',
    'âœ“': '✓',
    'â ³': '⏳',
    'â Œ': '❌',
    'â ¤ï¸ ': '❤️',
    'âœ✨': '✨',
    'ðŸ›’': '🛒',
    'âœ•': '✕',
    'ðŸ’–': '💖',
    'ðŸ‘—': '👗'
}

for filepath in glob.glob('*.html') + glob.glob('*.js') + glob.glob('*.css'):
    if 'fix' in filepath: continue
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        modified = content
        for bad, good in replacements.items():
            modified = modified.replace(bad, good)
            
        if modified != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(modified)
            print(f'Fixed {filepath}')
    except Exception as e:
        pass
