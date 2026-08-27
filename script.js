/* ============================================================
   Veloura Ã¢â‚¬â€ Pinterest-Style Dress Shop
   Main JavaScript
   ============================================================ */

'use strict';

// ============================================================
// CART & WISHLIST STATE
// ============================================================
let cart = JSON.parse(localStorage.getItem('dp_cart') || '[]');
let wishlist = new Set(JSON.parse(localStorage.getItem('dp_wishlist') || '[]'));
let followedDesigners = new Set(JSON.parse(localStorage.getItem('dp_followed') || '[]'));
let currentFilter = 'all';
let currentSearch = '';
let currentModal = null;

// ============================================================
// DRESS DATA
// Local assets used first, then verified Unsplash images
// ============================================================
const DRESSES = [
  {
    id: 1,
    title: "Anarkali Kurti — Floral Bloom",
    price: "₹1,299",
    originalPrice: "₹2,199",
    category: "casual",
    desc: "Elegant floral Anarkali kurti in soft cotton blend. Perfect for festive occasions, family gatherings, and everyday elegance.",
    tags: ["Anarkali", "Floral", "Cotton", "Festive"],
    image: "assets/kurti1.jpg",
    designer: "Luxe Essentials",
    designerHandle: "@priyacollections",
    designerAvatar: "https://randomuser.me/api/portraits/women/5.jpg",
    saves: 4821,
    views: 29400,
    height: 420,
    inStock: true,
    rating: 4.8,
    reviews: 312,
  },
  {
    id: 2,
    title: "Straight Kurti — Pastel Charm",
    price: "₹999",
    originalPrice: "₹1,599",
    category: "formal",
    desc: "Minimalist straight-cut kurti in pastel shades. Office-ready and effortlessly stylish for modern women.",
    tags: ["Straight Cut", "Pastel", "Office Wear", "Modern"],
    image: "assets/kurti2.jpg",
    designer: "Sunny Bloom Studio",
    designerHandle: "@lakshmiboutique",
    designerAvatar: "https://randomuser.me/api/portraits/women/9.jpg",
    saves: 3102,
    views: 18700,
    height: 380,
    inStock: true,
    rating: 4.6,
    reviews: 198,
  },
  {
    id: 3,
    title: "Embroidered Kurti — Heritage Craft",
    price: "₹1,849",
    originalPrice: "₹3,200",
    category: "evening",
    desc: "Richly embroidered kurti inspired by traditional Indian craftsmanship. Handcrafted detailing on premium fabric.",
    tags: ["Embroidered", "Traditional", "Handcraft", "Premium"],
    image: "assets/kurti3.jpg",
    designer: "Kavya Ethnic Studio",
    designerHandle: "@kavyaethnic",
    designerAvatar: "https://randomuser.me/api/portraits/women/11.jpg",
    saves: 5670,
    views: 38200,
    height: 440,
    inStock: true,
    rating: 4.9,
    reviews: 421,
  },
  {
    id: 4,
    title: "A-Line Kurti — Summer Fresh",
    price: "₹849",
    originalPrice: "₹1,299",
    category: "summer",
    desc: "Breezy A-line kurti in vibrant summer colours. Light, comfortable, and perfect for hot days.",
    tags: ["A-Line", "Summer", "Vibrant", "Lightweight"],
    image: "assets/kurti4.jpg",
    designer: "Priya Collections",
    designerHandle: "@priyacollections",
    designerAvatar: "https://randomuser.me/api/portraits/women/5.jpg",
    saves: 2980,
    views: 16400,
    height: 360,
    inStock: true,
    rating: 4.5,
    reviews: 144,
  },
  {
    id: 5,
    title: "Kurti with Palazzo — Festival Set",
    price: "₹1,649",
    originalPrice: "₹2,800",
    category: "party",
    desc: "Stunning festival set with printed kurti and matching palazzo pants. Complete the look in style.",
    tags: ["Set", "Palazzo", "Festival", "Printed"],
    image: "assets/kurti5.jpg",
    designer: "Shree Fashion",
    designerHandle: "@shreefashion",
    designerAvatar: "https://randomuser.me/api/portraits/women/15.jpg",
    saves: 6890,
    views: 44000,
    height: 400,
    inStock: true,
    rating: 4.7,
    reviews: 389,
  },
  {
    id: 6,
    title: "Long Kurti — Boho Ethnic",
    price: "₹1,199",
    originalPrice: "₹2,000",
    category: "bohemian",
    desc: "Floor-length boho kurti with mirror work and tassel detailing. Free-spirited, elegant, and uniquely you.",
    tags: ["Long", "Mirror Work", "Tassel", "Ethnic Boho"],
    image: "assets/kurti6.jpg",
    designer: "Desert Muse India",
    designerHandle: "@desertmuseindia",
    designerAvatar: "https://randomuser.me/api/portraits/women/23.jpg",
    saves: 4230,
    views: 27800,
    height: 450,
    inStock: true,
    rating: 4.8,
    reviews: 267,
  },
  {
    id: 7,
    title: "Ivory Dream Bridal Gown",
    price: "₹12,499",
    originalPrice: "₹18,000",
    category: "bridal",
    desc: "An ethereal bridal gown with delicate lace appliqué and a sweeping cathedral train. Your fairytale begins here.",
    tags: ["Ivory", "Lace", "Cathedral Train", "Bridal"],
    image: "assets/hero_gown.png",
    designer: "Vera's Atelier",
    designerHandle: "@verasatelier",
    designerAvatar: "https://randomuser.me/api/portraits/women/20.jpg",
    saves: 9820,
    views: 72000,
    height: 460,
    inStock: true,
    rating: 5.0,
    reviews: 512,
  },
  {
    id: 8,
    title: "Floral Maxi Dress",
    price: "₹2,199",
    originalPrice: "₹3,500",
    category: "summer",
    desc: "Light, breezy floral maxi dress perfect for garden parties, brunches, and weekend getaways.",
    tags: ["Floral", "Maxi", "Summer", "Cotton"],
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80",
    designer: "Sunny Bloom Studio",
    designerHandle: "@sunnybloom",
    designerAvatar: "https://randomuser.me/api/portraits/women/31.jpg",
    saves: 3102,
    views: 18700,
    height: 340,
    inStock: true,
    rating: 4.4,
    reviews: 178,
  },
  {
    id: 9,
    title: "Midnight Velvet Slip Dress",
    price: "₹3,499",
    originalPrice: "₹5,200",
    category: "cocktail",
    desc: "Luxuriously smooth velvet slip dress in deep midnight blue. Simple, stunning, and utterly sophisticated.",
    tags: ["Velvet", "Slip Dress", "Navy", "Cocktail"],
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80",
    designer: "Studio Nuit",
    designerHandle: "@studionuit",
    designerAvatar: "https://randomuser.me/api/portraits/women/27.jpg",
    saves: 3780,
    views: 22100,
    height: 350,
    inStock: true,
    rating: 4.7,
    reviews: 203,
  },
  {
    id: 10,
    title: "Rosé Balloon Sleeve Dress",
    price: "₹2,499",
    originalPrice: "₹3,800",
    category: "casual",
    desc: "Charming balloon sleeves in blush rosé. The perfect date-night dress that works just as well for daytime outings.",
    tags: ["Blush", "Balloon Sleeve", "Date Night", "Cute"],
    image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&q=80",
    designer: "Petal & Stitch",
    designerHandle: "@petalstitch",
    designerAvatar: "https://randomuser.me/api/portraits/women/34.jpg",
    saves: 4210,
    views: 27000,
    height: 320,
    inStock: false,
    rating: 4.6,
    reviews: 156,
  },
  {
    id: 11,
    title: "Sage Wrap Midi Dress",
    price: "₹1,999",
    originalPrice: "₹2,999",
    category: "casual",
    desc: "A universally flattering wrap silhouette in sage green. Adjustable fit, timeless style.",
    tags: ["Sage", "Wrap", "Midi", "Versatile"],
    image: "https://images.unsplash.com/photo-1515347619152-478ebaf15a77?w=600&q=80",
    designer: "Green Thread Co.",
    designerHandle: "@greenthread",
    designerAvatar: "https://randomuser.me/api/portraits/women/38.jpg",
    saves: 1980,
    views: 11200,
    height: 400,
    inStock: true,
    rating: 4.3,
    reviews: 91,
  },
  {
    id: 12,
    title: "Emerald Velvet Party Dress",
    price: "₹3,299",
    originalPrice: "₹4,800",
    category: "party",
    desc: "Sumptuous emerald velvet mini with puffed sleeves. The ultimate festive season show-stopper.",
    tags: ["Emerald", "Velvet", "Puff Sleeve", "Festive"],
    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80",
    designer: "Glam by Rosa",
    designerHandle: "@glamrosa",
    designerAvatar: "https://randomuser.me/api/portraits/women/15.jpg",
    saves: 5120,
    views: 33000,
    height: 340,
    inStock: true,
    rating: 4.8,
    reviews: 344,
  },
  {
    id: 13,
    title: "1950s Tea Party Dress",
    price: "₹3,799",
    originalPrice: "₹5,500",
    category: "vintage",
    desc: "Swing into the past with this polka-dot 1950s-inspired tea-length dress. Full skirt, fitted bodice, pure nostalgia.",
    tags: ["Vintage", "Polka Dot", "Tea Length", "1950s"],
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80",
    designer: "Retro Revive",
    designerHandle: "@retrorevive",
    designerAvatar: "https://randomuser.me/api/portraits/women/44.jpg",
    saves: 5630,
    views: 34500,
    height: 360,
    inStock: true,
    rating: 4.5,
    reviews: 189,
  },
  {
    id: 14,
    title: "Dusty Rose Boho Maxi",
    price: "₹2,799",
    originalPrice: "₹4,200",
    category: "bohemian",
    desc: "Romantic dusty rose maxi with flowy tiers and crochet detailing. Made for golden-hour moments.",
    tags: ["Dusty Rose", "Tiered", "Crochet", "Romantic"],
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80",
    designer: "Desert Muse India",
    designerHandle: "@desertmuseindia",
    designerAvatar: "https://randomuser.me/api/portraits/women/23.jpg",
    saves: 4030,
    views: 25800,
    height: 410,
    inStock: true,
    rating: 4.6,
    reviews: 222,
  },
  {
    id: 15,
    title: "Corporate Emerald Sheath",
    price: "₹2,999",
    originalPrice: "₹4,500",
    category: "formal",
    desc: "Polished emerald green sheath dress with clean lines. Effortlessly professional for important meetings.",
    tags: ["Emerald", "Sheath", "Office", "Professional"],
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80",
    designer: "House of Laurent",
    designerHandle: "@houseoflaurent",
    designerAvatar: "https://randomuser.me/api/portraits/women/11.jpg",
    saves: 1650,
    views: 9800,
    height: 370,
    inStock: true,
    rating: 4.4,
    reviews: 112,
  },
  {
    id: 16,
    title: "Noir Asymmetric Cocktail",
    price: "₹4,299",
    originalPrice: "₹6,000",
    category: "cocktail",
    desc: "Sharp asymmetric hemline and one-shoulder strap create a modern art-inspired cocktail silhouette.",
    tags: ["Black", "Asymmetric", "One Shoulder", "Modern"],
    image: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&q=80",
    designer: "Lakshmi Boutique",
    designerHandle: "@studionuit",
    designerAvatar: "https://randomuser.me/api/portraits/women/27.jpg",
    saves: 2940,
    views: 17800,
    height: 350,
    inStock: true,
    rating: 4.7,
    reviews: 176,
  },
  {
    id: 17,
    title: "Indo-Western Dhoti Kurti Set",
    price: "₹2,599",
    originalPrice: "₹3,999",
    category: "party",
    desc: "A chic fusion of traditional silhouette and modern cuts. Features a draped dhoti bottom with an embroidered peplum kurti.",
    tags: ["Indo-Western", "Dhoti", "Peplum", "Fusion"],
    image: "https://images.unsplash.com/photo-1622519356614-2ccfbaf4bd60?w=600&q=80",
    designer: "Fusion Threads",
    designerHandle: "@fusionthreads",
    designerAvatar: "https://randomuser.me/api/portraits/women/41.jpg",
    saves: 3410,
    views: 15200,
    height: 380,
    inStock: true,
    rating: 4.8,
    reviews: 215,
  },
  {
    id: 18,
    title: "Asymmetric Cape Kurti",
    price: "₹3,199",
    originalPrice: "₹4,500",
    category: "evening",
    desc: "Elevate your evening look with this Indo-Western cape style kurti. Flowy georgette with minimal zari work on the borders.",
    tags: ["Cape", "Indo-Western", "Georgette", "Evening"],
    image: "https://images.unsplash.com/photo-1495385794356-15371f348c31?w=600&q=80",
    designer: "Nyra Designs",
    designerHandle: "@nyradesigns",
    designerAvatar: "https://randomuser.me/api/portraits/women/52.jpg",
    saves: 4120,
    views: 22000,
    height: 350,
    inStock: true,
    rating: 4.6,
    reviews: 189,
  },
  {
    id: 19,
    title: "Jacket Style Slit Kurti",
    price: "₹2,899",
    originalPrice: "₹4,200",
    category: "casual",
    desc: "A contemporary jacket-style long kurti with a high front slit. Pair it with denim or leggings for a smart Indo-Western look.",
    tags: ["Jacket Kurti", "Slit", "Contemporary", "Fusion"],
    image: "https://images.unsplash.com/photo-1512411984620-3331b6540b71?w=600&q=80",
    designer: "Urban Ethnic",
    designerHandle: "@urbanethnic",
    designerAvatar: "https://randomuser.me/api/portraits/women/63.jpg",
    saves: 2890,
    views: 12400,
    height: 400,
    inStock: true,
    rating: 4.5,
    reviews: 134,
  },
  {
    id: 20,
    title: "Kaftan Kurti with Tassels",
    price: "₹1,899",
    originalPrice: "₹2,799",
    category: "summer",
    desc: "Breezy and stylish Indo-Western Kaftan kurti with bohemian tassel details. Perfect for resort wear or festive brunches.",
    tags: ["Kaftan", "Boho", "Indo-Western", "Tassels"],
    image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&q=80",
    designer: "Boho Chic India",
    designerHandle: "@bohochicindia",
    designerAvatar: "https://randomuser.me/api/portraits/women/12.jpg",
    saves: 3750,
    views: 19800,
    height: 360,
    inStock: true,
    rating: 4.7,
    reviews: 201,
  },
  {
    id: 21,
    title: "Royal Red Bridal Lehenga",
    price: "₹45,999",
    originalPrice: "₹65,000",
    category: "bridal",
    desc: "A breathtaking bridal lehenga in rich crimson red, heavily embroidered with zardozi and antique gold threadwork. Features a double dupatta for that perfect royal entrance.",
    tags: ["Bridal", "Lehenga", "Red", "Zardozi"],
    image: "https://images.unsplash.com/photo-1595349658394-1b058a58ec71?w=600&q=80",
    designer: "Sabyasachi Heritage",
    designerHandle: "@sabyasachiheritage",
    designerAvatar: "https://randomuser.me/api/portraits/women/65.jpg",
    saves: 12400,
    views: 89000,
    height: 480,
    inStock: true,
    rating: 5.0,
    reviews: 421,
  },
  {
    id: 22,
    title: "Kanjivaram Silk Saree",
    price: "₹18,499",
    originalPrice: "₹24,000",
    category: "formal",
    desc: "Authentic handwoven Kanjivaram silk saree in deep magenta with an intricate gold zari border. A timeless heirloom piece for weddings and grand festivals.",
    tags: ["Saree", "Silk", "Kanjivaram", "Traditional"],
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80",
    designer: "Nalli Silks",
    designerHandle: "@nallisilks",
    designerAvatar: "https://randomuser.me/api/portraits/women/48.jpg",
    saves: 8300,
    views: 45000,
    height: 400,
    inStock: true,
    rating: 4.9,
    reviews: 632,
  },
  {
    id: 23,
    title: "Sequin Mermaid Party Gown",
    price: "₹8,999",
    originalPrice: "₹14,500",
    category: "party",
    desc: "Make the whole room shimmer. A figure-hugging mermaid silhouette gown entirely covered in rose-gold sequins with a dramatic sweeping train.",
    tags: ["Gown", "Sequin", "Rose Gold", "Party"],
    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80",
    designer: "Luxe Couture",
    designerHandle: "@luxecouture",
    designerAvatar: "https://randomuser.me/api/portraits/women/22.jpg",
    saves: 5600,
    views: 31000,
    height: 450,
    inStock: true,
    rating: 4.8,
    reviews: 289,
  },
  {
    id: 24,
    title: "Linen Everyday Tunic Top",
    price: "₹999",
    originalPrice: "₹1,499",
    category: "casual",
    desc: "Effortlessly breezy linen tunic with a mandarin collar and roll-up sleeves. The perfect staple for hot summer days and casual errands.",
    tags: ["Tunic", "Linen", "Casual", "Everyday"],
    image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&q=80",
    designer: "Cotton Fab",
    designerHandle: "@cottonfab",
    designerAvatar: "https://randomuser.me/api/portraits/women/14.jpg",
    saves: 2100,
    views: 15400,
    height: 320,
    inStock: true,
    rating: 4.5,
    reviews: 87,
  },
  {
    id: 25,
    title: "Printed Silk Co-ord Set",
    price: "₹3,499",
    originalPrice: "₹5,200",
    category: "party",
    desc: "A bold geometric print co-ord set featuring wide-leg trousers and a matching oversized silk blouse. Ultimate comfort meets high fashion.",
    tags: ["Co-ord", "Silk", "Printed", "Modern"],
    image: "https://images.unsplash.com/photo-1502716115624-b56ef31409bb?w=600&q=80",
    designer: "Studio Urban",
    designerHandle: "@studiourban",
    designerAvatar: "https://randomuser.me/api/portraits/women/35.jpg",
    saves: 4900,
    views: 28000,
    height: 380,
    inStock: true,
    rating: 4.7,
    reviews: 145,
  }
];

// ============================================================
// HELPERS
// ============================================================
function saveState() {
  localStorage.setItem('dp_cart', JSON.stringify(cart));
  localStorage.setItem('dp_wishlist', JSON.stringify([...wishlist]));
  localStorage.setItem('dp_followed', JSON.stringify([...followedDesigners]));
}

function formatCount(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'k';
  return n;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = '';
  for (let i = 0; i < 5; i++) {
    if (i < full) html += '★';
    else if (i === full && half) html += '½';
    else html += '☆';
  }
  return html;
}

function isInCart(id) {
  return cart.some(item => item.id === id);
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    badge.textContent = cart.length;
    badge.style.display = cart.length > 0 ? 'flex' : 'none';
  }
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlistBadge');
  const btn = document.getElementById('wishlistBtn');
  if (badge) {
    badge.textContent = wishlist.size;
    badge.style.display = wishlist.size > 0 ? 'flex' : 'none';
  }
  if (btn) btn.classList.toggle('has-items', wishlist.size > 0);
}

// ============================================================
// TOAST
// ============================================================
function showToast(msg, type = 'default') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show toast-${type}`;
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ============================================================
// ADD TO CART
// ============================================================
function addToCart(dress, btnEl) {
  if (isInCart(dress.id)) {
    showToast(`Already in cart! Go to checkout →`, 'info');
    return;
  }
  cart.push({ id: dress.id, title: dress.title, price: dress.price, image: dress.image });
  saveState();
  updateCartBadge();

  btnEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> Added!`;
  btnEl.classList.add('added');
  btnEl.disabled = true;
  setTimeout(() => {
    btnEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Add to Cart`;
    btnEl.classList.remove('added');
    btnEl.disabled = false;
  }, 2000);
  showToast(`🛒 "${dress.title}" added to cart!`, 'success');
}

// ============================================================
// WISHLIST TOGGLE
// ============================================================
function toggleWishlist(dress, btnEl) {
  if (wishlist.has(dress.id)) {
    wishlist.delete(dress.id);
    btnEl.classList.remove('wishlisted');
    btnEl.setAttribute('aria-label', 'Add to wishlist');
    showToast(`Removed from wishlist`, 'default');
  } else {
    wishlist.add(dress.id);
    btnEl.classList.add('wishlisted');
    btnEl.setAttribute('aria-label', 'Remove from wishlist');
    // Heartbeat animation
    btnEl.style.transform = 'scale(1.4)';
    setTimeout(() => btnEl.style.transform = '', 300);
    showToast(`💖 Added to wishlist!`, 'success');
  }
  saveState();
  updateWishlistBadge();
}

// ============================================================
// FILTER & SEARCH
// ============================================================
function getFilteredDresses() {
  return DRESSES.filter(d => {
    const matchCat = currentFilter === 'all' || d.category === currentFilter;
    const q = currentSearch.toLowerCase().trim();
    const matchSearch = !q
      || d.title.toLowerCase().includes(q)
      || d.category.toLowerCase().includes(q)
      || d.designer.toLowerCase().includes(q)
      || d.tags.some(t => t.toLowerCase().includes(q))
      || d.price.includes(q);
    return matchCat && matchSearch;
  });
}

// ============================================================
// CARD CREATION
// ============================================================
function createCard(dress, index) {
  const inWishlist = wishlist.has(dress.id);
  const inCartAlready = isInCart(dress.id);
  const discountPct = dress.originalPrice
    ? Math.round((1 - parseInt(dress.price.replace(/[^\d]/g, '')) / parseInt(dress.originalPrice.replace(/[^\d]/g, ''))) * 100)
    : 0;

  const card = document.createElement('div');
  card.className = 'pin-card';
  card.dataset.id = dress.id;
  card.style.animationDelay = `${Math.min(index * 50, 500)}ms`;

  card.innerHTML = `
    <div class="pin-image-wrap">
      <img
        class="pin-image"
        src="${dress.image}"
        alt="${dress.title}"
        loading="lazy"
        style="height:${dress.height}px;"
        onerror="this.src='assets/kurti' + (( ${dress.id} % 6 ) + 1) + '.jpg'"
      />
      ${discountPct > 0 ? `<span class="discount-badge">${discountPct}% OFF</span>` : ''}
      ${!dress.inStock ? `<span class="out-of-stock-badge">Out of Stock</span>` : ''}
      <div class="pin-overlay"></div>
      <span class="pin-category-badge">${dress.category}</span>

      <!-- Wishlist heart -->
      <button class="pin-wishlist-btn ${inWishlist ? 'wishlisted' : ''}" data-id="${dress.id}" aria-label="${inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}">
        <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>

      <!-- Add to Cart overlay button -->
      <div class="pin-cart-overlay">
        <button class="pin-cart-btn ${inCartAlready ? 'added' : ''}" data-id="${dress.id}" ${!dress.inStock ? 'disabled' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          ${inCartAlready ? 'In Cart' : (dress.inStock ? 'Add to Cart' : 'Out of Stock')}
        </button>
      </div>
    </div>

    <div class="pin-info">
      <div class="pin-title">${dress.title}</div>
      <div class="pin-price-row">
        <span class="pin-price">${dress.price}</span>
        ${dress.originalPrice ? `<span class="pin-original-price">${dress.originalPrice}</span>` : ''}
      </div>
      <div class="pin-rating">
        <span class="stars">${renderStars(dress.rating)}</span>
        <span class="rating-count">(${dress.reviews})</span>
      </div>
      <div class="pin-footer">
        <div class="pin-designer">
          <img class="pin-designer-avatar" src="${dress.designerAvatar}" alt="${dress.designer}" loading="lazy" onerror="this.src='https://randomuser.me/api/portraits/women/1.jpg'"/>
          <span class="pin-designer-name">${dress.designer}</span>
        </div>
        <div class="pin-saves">
          <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          ${formatCount(dress.saves)}
        </div>
      </div>
    </div>
  `;

  // Wishlist button
  card.querySelector('.pin-wishlist-btn').addEventListener('click', e => {
    e.stopPropagation();
    toggleWishlist(dress, e.currentTarget);
  });

  // Cart button
  card.querySelector('.pin-cart-btn').addEventListener('click', e => {
    e.stopPropagation();
    if (dress.inStock) addToCart(dress, e.currentTarget);
  });

  // Open modal on card click
  card.addEventListener('click', () => openModal(dress));

  return card;
}

// ============================================================
// RENDER GRID
// ============================================================
function renderGrid(dresses) {
  const grid = document.getElementById('masonryGrid');
  grid.innerHTML = '';

  if (dresses.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-emoji">👗</div>
        <h3>No dresses found</h3>
        <p>Try a different search or browse another category</p>
      </div>`;
    return;
  }

  dresses.forEach((dress, i) => grid.appendChild(createCard(dress, i)));
}

// ============================================================
// MODAL
// ============================================================
function openModal(dress) {
  currentModal = dress;
  const overlay = document.getElementById('modalOverlay');
  const inWishlist = wishlist.has(dress.id);
  const inCartAlready = isInCart(dress.id);
  const discountPct = dress.originalPrice
    ? Math.round((1 - parseInt(dress.price.replace(/[^\d]/g, '')) / parseInt(dress.originalPrice.replace(/[^\d]/g, ''))) * 100)
    : 0;

  const related = DRESSES.filter(d => d.category === dress.category && d.id !== dress.id).slice(0, 3);

  document.getElementById('modalImage').src = dress.image;
  document.getElementById('modalImage').alt = dress.title;
  document.getElementById('modalTitle').textContent = dress.title;
  document.getElementById('modalPrice').innerHTML = `
    ${dress.price}
    ${dress.originalPrice ? `<span class="modal-original-price">${dress.originalPrice}</span>` : ''}
    ${discountPct > 0 ? `<span class="modal-discount-badge">${discountPct}% OFF</span>` : ''}
  `;
  document.getElementById('modalDesc').textContent = dress.desc;
  document.getElementById('modalDesignerAvatar').src = dress.designerAvatar;
  document.getElementById('modalDesignerName').textContent = dress.designer;
  document.getElementById('modalDesignerHandle').textContent = dress.designerHandle;
  document.getElementById('modalSaves').textContent = formatCount(dress.saves);
  document.getElementById('modalViews').textContent = formatCount(dress.views);
  document.getElementById('modalRating').innerHTML = `${renderStars(dress.rating)} <span style="color:#555;font-size:.85rem">${dress.rating} · ${dress.reviews} reviews</span>`;

  // Tags
  document.getElementById('modalTags').innerHTML = dress.tags.map(t => `<span class="modal-tag">${t}</span>`).join('');

  // Modal cart button
  const cartBtn = document.getElementById('modalCartBtn');
  if (dress.inStock) {
    cartBtn.innerHTML = inCartAlready
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> In Cart`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Add to Cart`;
    cartBtn.className = 'modal-cart-btn' + (inCartAlready ? ' added' : '');
    cartBtn.disabled = inCartAlready;
  } else {
    cartBtn.innerHTML = 'Out of Stock';
    cartBtn.className = 'modal-cart-btn out-of-stock';
    cartBtn.disabled = true;
  }

  // Modal wishlist button
  const wishBtn = document.getElementById('modalWishBtn');
  wishBtn.innerHTML = inWishlist
    ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> Wishlisted`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> Wishlist`;
  wishBtn.className = 'modal-wish-btn' + (inWishlist ? ' wishlisted' : '');

  // Follow button
  const followed = followedDesigners.has(dress.designerHandle);
  const followBtn = document.getElementById('modalFollowBtn');
  followBtn.textContent = followed ? 'Following' : 'Follow';
  followBtn.className = 'follow-btn' + (followed ? ' following' : '');

  // Related
  const relEl = document.getElementById('modalRelated');
  relEl.innerHTML = related.length
    ? related.map(r => `<img class="modal-related-img" src="${r.image}" alt="${r.title}" title="${r.title}" data-id="${r.id}" loading="lazy" onerror="this.src='assets/kurti1.jpg'"/>`).join('')
    : '<p style="color:#999;font-size:.85rem">No related items</p>';

  relEl.querySelectorAll('.modal-related-img').forEach(img => {
    img.addEventListener('click', () => {
      const rel = DRESSES.find(d => d.id === +img.dataset.id);
      if (rel) openModal(rel);
    });
  });

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
  currentModal = null;
}

// ============================================================
// CATEGORY FILTER
// ============================================================
function initChips() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.dataset.cat;
      renderGrid(getFilteredDresses());
    });
  });
}

// ============================================================
// SEARCH
// ============================================================
function initSearch() {
  const input = document.getElementById('searchInput');
  const clear = document.getElementById('searchClear');

  let debounceTimer;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      currentSearch = input.value;
      clear.classList.toggle('visible', input.value.length > 0);
      renderGrid(getFilteredDresses());
    }, 220);
  });

  clear.addEventListener('click', () => {
    input.value = '';
    currentSearch = '';
    clear.classList.remove('visible');
    input.focus();
    renderGrid(getFilteredDresses());
  });
}

// ============================================================
// NAVBAR SCROLL EFFECT
// ============================================================
function initNavScroll() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });
}

// ============================================================
// NAV PILL TOGGLE
// ============================================================
function initNavPills() {
  const today = document.getElementById('todayBtn');
  const following = document.getElementById('followingBtn');
  today.addEventListener('click', () => {
    today.classList.add('active-pill');
    following.classList.remove('active-pill');
    currentFilter = 'all';
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    document.querySelector('.chip[data-cat="all"]').classList.add('active');
    renderGrid(getFilteredDresses());
    showToast('Showing today\'s picks ✨');
  });
  following.addEventListener('click', () => {
    following.classList.add('active-pill');
    today.classList.remove('active-pill');
    const followedItems = DRESSES.filter(d => followedDesigners.has(d.designerHandle));
    if (followedItems.length) {
      renderGrid(followedItems);
      showToast(`Showing ${followedItems.length} items from followed designers 👗`);
    } else {
      showToast('Follow some designers to see their items here!');
      today.classList.add('active-pill');
      following.classList.remove('active-pill');
    }
  });
}

// ============================================================
// MODAL EVENT BINDINGS
// ============================================================
function initModal() {
  const overlay = document.getElementById('modalOverlay');
  document.getElementById('modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Cart button in modal
  document.getElementById('modalCartBtn').addEventListener('click', () => {
    if (!currentModal || !currentModal.inStock) return;
    addToCart(currentModal, document.getElementById('modalCartBtn'));
  });

  // Wishlist button in modal
  document.getElementById('modalWishBtn').addEventListener('click', () => {
    if (!currentModal) return;
    toggleWishlist(currentModal, document.getElementById('modalWishBtn'));
    // Re-render wishlist button state
    const inWishlist = wishlist.has(currentModal.id);
    const btn = document.getElementById('modalWishBtn');
    btn.innerHTML = inWishlist
      ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> Wishlisted`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> Wishlist`;
    btn.className = 'modal-wish-btn' + (inWishlist ? ' wishlisted' : '');
  });

  // Share
  document.getElementById('modalShareBtn').addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link copied to clipboard 🔗');
    }
  });

  // Follow
  document.getElementById('modalFollowBtn').addEventListener('click', () => {
    if (!currentModal) return;
    const h = currentModal.designerHandle;
    const btn = document.getElementById('modalFollowBtn');
    if (followedDesigners.has(h)) {
      followedDesigners.delete(h);
      btn.textContent = 'Follow';
      btn.classList.remove('following');
      showToast(`Unfollowed ${currentModal.designer}`);
    } else {
      followedDesigners.add(h);
      btn.textContent = 'Following';
      btn.classList.add('following');
      showToast(`Now following ${currentModal.designer} ✨`);
    }
    saveState();
  });
}

// ============================================================
// CART DRAWER
// ============================================================
function openCartDrawer() {
  renderCartDrawer();
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function renderCartDrawer() {
  const body = document.getElementById('cartDrawerBody');
  const footer = document.getElementById('cartDrawerFooter');
  const countLabel = document.getElementById('cartCountLabel');

  countLabel.textContent = cart.length > 0 ? `${cart.length} item${cart.length > 1 ? 's' : ''}` : '';

  if (!cart.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-emoji">🛍️</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added any dresses yet. Start exploring!</p>
        <button class="cart-shop-btn" onclick="closeCartDrawer()">Browse Dresses</button>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  body.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <img class="cart-item-img" src="${item.image}" alt="${item.title}"
        onerror="this.src='assets/kurti1.jpg'"/>
      <div class="cart-item-info">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-price">${item.price}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${i}, -1)">−</button>
          <span class="qty-val">${item.qty || 1}</span>
          <button class="qty-btn" onclick="changeQty(${i}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${i})" title="Remove">✕</button>
    </div>
  `).join('');

  // Total
  const total = cart.reduce((sum, item) => {
    const price = parseInt((item.price || '0').replace(/[^\d]/g, '')) || 0;
    return sum + price * (item.qty || 1);
  }, 0);
  document.getElementById('cartTotalAmount').textContent = '₹' + total.toLocaleString('en-IN');
  footer.style.display = 'block';
}

function changeQty(index, delta) {
  if (!cart[index]) return;
  cart[index].qty = Math.max(1, (cart[index].qty || 1) + delta);
  saveState();
  updateCartBadge();
  renderCartDrawer();
}

function removeFromCart(index) {
  const title = cart[index]?.title || 'Item';
  cart.splice(index, 1);
  saveState();
  updateCartBadge();
  renderCartDrawer();
  showToast(`"${title}" removed from cart`);
}

function initCartDrawer() {
  document.getElementById('cartBtn').addEventListener('click', openCartDrawer);
  document.getElementById('cartDrawerClose').addEventListener('click', closeCartDrawer);
  document.getElementById('cartOverlay').addEventListener('click', closeCartDrawer);
  document.getElementById('cartContinueBtn').addEventListener('click', closeCartDrawer);
}

// ============================================================
// WISHLIST DRAWER
// ============================================================
function openWishlistDrawer() {
  renderWishlistDrawer();
  document.getElementById('wishlistDrawer').classList.add('open');
  document.getElementById('wishlistOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeWishlistDrawer() {
  document.getElementById('wishlistDrawer').classList.remove('open');
  document.getElementById('wishlistOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function renderWishlistDrawer() {
  const body   = document.getElementById('wishlistDrawerBody');
  const footer = document.getElementById('wishlistDrawerFooter');
  const countLabel = document.getElementById('wishlistCountLabel');

  const wishlisted = DRESSES.filter(d => wishlist.has(d.id));
  countLabel.textContent = wishlisted.length > 0 ? `${wishlisted.length} item${wishlisted.length > 1 ? 's' : ''}` : '';

  if (!wishlisted.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-emoji">💖</div>
        <h3>Your wishlist is empty</h3>
        <p>Tap the ❤️ heart on any dress card to save it here.</p>
        <button class="cart-shop-btn" onclick="closeWishlistDrawer()">Browse Dresses</button>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  body.innerHTML = wishlisted.map(dress => {
    const inCart = isInCart(dress.id);
    return `
    <div class="cart-item" id="wl-item-${dress.id}">
      <img class="cart-item-img" src="${dress.image}" alt="${dress.title}"
        onerror="this.src='assets/kurti1.jpg'"/>
      <div class="cart-item-info">
        <div class="cart-item-title">${dress.title}</div>
        <div class="cart-item-price">${dress.price}</div>
        <button
          onclick="moveWishlistToCart(${dress.id})"
          style="margin-top:6px;border:none;background:${inCart ? '#16A34A' : 'var(--primary)'};color:white;font-family:var(--font);font-size:.75rem;font-weight:700;padding:6px 14px;border-radius:99px;cursor:pointer;transition:all .2s">
          ${inCart ? '✓ In Cart' : '🛒 Add to Cart'}
        </button>
      </div>
      <button class="cart-item-remove" onclick="removeFromWishlist(${dress.id})" title="Remove from wishlist">✕</button>
    </div>`;
  }).join('');

  footer.style.display = 'block';
}

function moveWishlistToCart(id) {
  const dress = DRESSES.find(d => d.id === id);
  if (!dress || isInCart(id)) return;
  cart.push({ id: dress.id, title: dress.title, price: dress.price, image: dress.image, qty: 1 });
  saveState();
  updateCartBadge();
  renderWishlistDrawer();
  showToast(`🛒 "${dress.title}" added to cart!`, 'success');
}

function removeFromWishlist(id) {
  const dress = DRESSES.find(d => d.id === id);
  wishlist.delete(id);
  saveState();
  updateWishlistBadge();
  renderWishlistDrawer();
  // Also update heart on any visible card
  const cardBtn = document.querySelector(`.pin-wishlist-btn[data-id="${id}"]`);
  if (cardBtn) {
    cardBtn.classList.remove('wishlisted');
    const svg = cardBtn.querySelector('svg path');
    if (svg) svg.style.fill = 'none';
  }
  showToast(`Removed from wishlist`);
}

function initWishlistDrawer() {
  document.getElementById('wishlistBtn').addEventListener('click', openWishlistDrawer);
  document.getElementById('wishlistDrawerClose').addEventListener('click', closeWishlistDrawer);
  document.getElementById('wishlistOverlay').addEventListener('click', closeWishlistDrawer);
  document.getElementById('wishlistContinueBtn').addEventListener('click', closeWishlistDrawer);
  document.getElementById('wishlistMoveAllBtn').addEventListener('click', () => {
    const wishlisted = DRESSES.filter(d => wishlist.has(d.id));
    let added = 0;
    wishlisted.forEach(dress => {
      if (!isInCart(dress.id)) {
        cart.push({ id: dress.id, title: dress.title, price: dress.price, image: dress.image, qty: 1 });
        added++;
      }
    });
    saveState();
    updateCartBadge();
    renderWishlistDrawer();
    showToast(added > 0 ? `🛒 ${added} item${added > 1 ? 's' : ''} moved to cart!` : 'All items already in cart', added > 0 ? 'success' : 'info');
  });
}

// ============================================================
// DARK MODE
// ============================================================
function initDarkMode() {
  const html = document.documentElement;
  const btn = document.getElementById('darkToggle');
  // Restore saved preference
  const saved = localStorage.getItem('dp_theme') || 'light';
  html.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('dp_theme', next);
    showToast(next === 'dark' ? '🌙 Dark mode on' : '☀️ Light mode on');
  });
}

// ============================================================
// MISC NAV BUTTONS
// ============================================================
function initNavButtons() {
  document.getElementById('notifBtn').addEventListener('click', () => {
    showToast('You have 3 new notifications 🔔');
  });
  document.getElementById('logoBtn').addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    currentFilter = 'all';
    currentSearch = '';
    document.getElementById('searchInput').value = '';
    document.getElementById('searchClear').classList.remove('visible');
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    document.querySelector('.chip[data-cat="all"]').classList.add('active');
    renderGrid(getFilteredDresses());
  });
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  updateWishlistBadge();
  initDarkMode();
  initNavScroll();
  initChips();
  initSearch();
  initNavPills();
  initModal();
  initNavButtons();
  initCartDrawer();
  initWishlistDrawer();
  renderGrid(getFilteredDresses());
});



