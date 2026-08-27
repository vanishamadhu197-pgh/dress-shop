const fs = require('fs');
const path = require('path');

const dir = 'f:\\ds fsd';
const files = ['index.html', 'login.html', 'checkout.html', 'script.js', 'style.css'];

const replacements = {
    'â†’': '→',
    'ðŸ›’': '🛒',
    'âœ•': '✕',
    'ðŸ’–': '💖',
    'ðŸ‘—': '👗',
    'Ã¢â€ â€™': '→',
    'Ã°Å¸â€ºâ€™': '🛒',
    'Ã¢Å“â€•': '✕',
    'Ã°Å¸â€™â€“': '💖',
    'Ã°Å¸â€˜â€”': '👗',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80': 'assets/kurti1.jpg',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&q=80': 'assets/kurti1.jpg'
};

files.forEach(file => {
    let p = path.join(dir, file);
    if (!fs.existsSync(p)) return;
    let content = fs.readFileSync(p, 'utf8');
    
    let modified = content;
    for (const [bad, good] of Object.entries(replacements)) {
        modified = modified.split(bad).join(good);
    }
    
    if (file === 'checkout.html') {
        // Fix placing order empty cart logic
        modified = modified.replace('setTimeout(() => {', 'setTimeout(() => {\n      localStorage.setItem("dp_cart", "[]");');
    }
    
    fs.writeFileSync(p, modified, 'utf8');
});
console.log('Fixed encodings and URLs.');
