const fs = require('fs');
const path = require('path');

const dir = 'f:\\ds fsd';
const files = ['index.html', 'login.html', 'checkout.html', 'script.js', 'style.css'];

const replacements = {
    'Ã¢â‚¬â€ ': '—',
    'Ã°Å¸â€ â€”': '🔗',
    'Ã°Å¸â€ºÂ Ã¯Â¸Â ': '🛍️',
    'Ã¢Å“â€¢': '✕',
    'Ã¢Ëœâ‚¬Ã¯Â¸Â ': '☀️'
};

files.forEach(file => {
    let p = path.join(dir, file);
    if (!fs.existsSync(p)) return;
    let content = fs.readFileSync(p, 'utf8');
    
    let modified = content;
    for (const [bad, good] of Object.entries(replacements)) {
        modified = modified.split(bad).join(good);
    }
    
    fs.writeFileSync(p, modified, 'utf8');
});
console.log('Fixed more encodings in captions and text.');
