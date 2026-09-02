const fs = require('fs');

// Read script.js
let content = fs.readFileSync('script.js', 'utf8');

// Extract the DRESSES array definition
const match = content.match(/const DRESSES = (\[[\s\S]*?\]);/);
if (!match) {
  console.log("Could not find DRESSES array");
  process.exit(1);
}

const jsCode = match[1];
const DRESSES = eval(jsCode);

let sql = `-- AUTO-GENERATED SEED DATA\n\n`;

const designers = {};
const categories = {};
let designerCounter = 1;
let catCounter = 1;

DRESSES.forEach(d => {
  if (!designers[d.designer]) {
    designers[d.designer] = {
      id: '11111111-1111-1111-1111-1111111111' + String(designerCounter).padStart(2, '0'),
      name: d.designer,
      handle: d.designerHandle,
      avatar: d.designerAvatar
    };
    designerCounter++;
  }
  if (!categories[d.category]) {
    categories[d.category] = {
      id: '33333333-3333-3333-3333-3333333333' + String(catCounter).padStart(2, '0'),
      slug: d.category,
      display_name: d.category.charAt(0).toUpperCase() + d.category.slice(1)
    };
    catCounter++;
  }
});

sql += `-- Insert Designers\n`;
Object.values(designers).forEach(des => {
  sql += `INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('${des.id}', '${des.name.replace(/'/g, "''")}', '${des.handle.replace(/'/g, "''")}', '${des.avatar}') ON CONFLICT (id) DO NOTHING;\n`;
});

sql += `\n-- Insert Categories\n`;
Object.values(categories).forEach(cat => {
  sql += `INSERT INTO public.categories (id, slug, display_name) VALUES ('${cat.id}', '${cat.slug}', '${cat.display_name}') ON CONFLICT (id) DO NOTHING;\n`;
});

sql += `\n-- Insert Products\n`;
DRESSES.forEach((d, idx) => {
  const prodId = '77777777-7777-7777-7777-7777777777' + String(idx+1).padStart(2, '0');
  const desId = designers[d.designer].id;
  const catId = categories[d.category].id;
  const price = parseInt(d.price.replace('₹', '').replace(',', ''));
  const origPrice = d.originalPrice ? parseInt(d.originalPrice.replace('₹', '').replace(',', '')) : 'NULL';
  
  sql += `INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('${prodId}', '${d.title.replace(/'/g, "''")}', ${price}, ${origPrice}, '${d.desc.replace(/'/g, "''")}', '${d.image}', ${d.inStock}, ${d.rating}, ${d.reviews}, ${d.saves}, ${d.views}, '${desId}', '${catId}') ON CONFLICT (id) DO NOTHING;\n`;
  
  d.tags.forEach(t => {
    sql += `INSERT INTO public.product_tags (product_id, tag_name) VALUES ('${prodId}', '${t.replace(/'/g, "''")}');\n`;
  });
});

fs.writeFileSync('seed_full.sql', sql);
console.log("Wrote seed_full.sql");
