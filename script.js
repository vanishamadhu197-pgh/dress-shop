/* ============================================================
   Veloura — Pinterest-Style Dress Shop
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
let DRESSES = [];

// ============================================================
// HELPERS
// ============================================================
function sanitizeTitle(str) {
  if (!str) return '';
  return str.replace(/[\u001d\ufffd]+/g, '—')
    .replace(/\s*—+\s*/g, ' — ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function saveState() {
  localStorage.setItem('dp_cart', JSON.stringify(cart));
  localStorage.setItem('dp_wishlist', JSON.stringify([...wishlist]));
  localStorage.setItem('dp_followed', JSON.stringify([...followedDesigners]));

  const user = await getCurrentUser();
  if (!user) return;

  // Sync wishlist
  try {
    await sbClient.from('wishlist_items').delete().eq('user_id', user.id);
    if (wishlist.size > 0) {
      const wlInserts = Array.from(wishlist).map(id => ({ user_id: user.id, product_id: id }));
      await sbClient.from('wishlist_items').insert(wlInserts);
    }

    // Sync cart
    await sbClient.from('cart_items').delete().eq('user_id', user.id);
    if (cart.length > 0) {
      const cartInserts = cart.map(item => ({ user_id: user.id, product_id: item.id, quantity: item.qty || 1 }));
      await sbClient.from('cart_items').insert(cartInserts);
    }
  } catch (err) {
    console.error("Error saving state to DB:", err);
  }
}

async function loadStateFromDB() {
  const user = await getCurrentUser();
  if (!user) return;

  try {
    const { data: wlData } = await sbClient.from('wishlist_items').select('product_id').eq('user_id', user.id);
    if (wlData && wlData.length > 0) {
      wishlist = new Set(wlData.map(w => w.product_id));
      localStorage.setItem('dp_wishlist', JSON.stringify([...wishlist]));
    }

    const { data: cartData } = await sbClient.from('cart_items').select('product_id, quantity').eq('user_id', user.id);
    if (cartData && cartData.length > 0) {
      cart = cartData.map(c => {
        const d = DRESSES.find(dr => dr.id === c.product_id);
        return d ? { id: d.id, title: d.title, price: d.price, image: d.image, qty: c.quantity } : null;
      }).filter(x => x !== null);
      localStorage.setItem('dp_cart', JSON.stringify(cart));
    }

    updateCartBadge();
    updateWishlistBadge();
  } catch (err) {
    console.error("Error loading state from DB:", err);
  }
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
  if (!t) return;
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
  cart.push({ id: dress.id, title: dress.title, price: dress.price, image: dress.image, qty: 1 });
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
        onerror="this.onerror=null; this.src='assets/kurti' + (Math.floor(Math.random() * 6) + 1) + '.jpg'"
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
          <img class="pin-designer-avatar" src="${dress.designerAvatar}" alt="${dress.designer}" loading="lazy" onerror="this.onerror=null; this.src='https://randomuser.me/api/portraits/women/1.jpg'"/>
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
    ? related.map(r => `<img class="modal-related-img" src="${r.image}" alt="${r.title}" title="${r.title}" data-id="${r.id}" loading="lazy" onerror="this.onerror=null; this.src='assets/kurti1.jpg'"/>`).join('')
    : '<p style="color:#999;font-size:.85rem">No related items</p>';

  relEl.querySelectorAll('.modal-related-img').forEach(img => {
    img.addEventListener('click', () => {
      const rel = DRESSES.find(d => String(d.id) === String(img.dataset.id));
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
        onerror="this.onerror=null; this.src='assets/kurti1.jpg'"/>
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
  const body = document.getElementById('wishlistDrawerBody');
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
        onerror="this.onerror=null; this.src='assets/kurti1.jpg'"/>
      <div class="cart-item-info">
        <div class="cart-item-title">${dress.title}</div>
        <div class="cart-item-price">${dress.price}</div>
        <button
          onclick="moveWishlistToCart('${dress.id}')"
          style="margin-top:6px;border:none;background:${inCart ? '#16A34A' : 'var(--primary)'};color:white;font-family:var(--font);font-size:.75rem;font-weight:700;padding:6px 14px;border-radius:99px;cursor:pointer;transition:all .2s">
          ${inCart ? '✓ In Cart' : '🛒 Add to Cart'}
        </button>
      </div>
      <button class="cart-item-remove" onclick="removeFromWishlist('${dress.id}')" title="Remove from wishlist">✕</button>
    </div>`;
  }).join('');

  footer.style.display = 'block';
}

function moveWishlistToCart(id) {
  const dress = DRESSES.find(d => String(d.id) === String(id));
  if (!dress || isInCart(id)) return;
  cart.push({ id: dress.id, title: dress.title, price: dress.price, image: dress.image, qty: 1 });
  saveState();
  updateCartBadge();
  renderWishlistDrawer();
  showToast(`🛒 "${dress.title}" added to cart!`, 'success');
}

function removeFromWishlist(id) {
  const dress = DRESSES.find(d => String(d.id) === String(id));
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
// NOTIFICATION CENTER
// ============================================================
const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'offers',
    title: 'Festive Summer Collection Drop ✨',
    body: 'Discover 10 newly curated Anarkali & Straight Kurtis from Priya Collections.',
    time: '15m ago',
    unread: true,
    icon: '👗',
    action: { type: 'category', value: 'casual', label: 'Explore Drop' }
  },
  {
    id: 'notif-2',
    type: 'offers',
    title: 'Flash Sale: 20% OFF 🏷️',
    body: 'Use promo code DRESS20 at checkout to save ₹200 on all orders above ₹1,000.',
    time: '2h ago',
    unread: true,
    icon: '🎁',
    action: { type: 'coupon', value: 'DRESS20', label: 'Copy Code' }
  },
  {
    id: 'notif-3',
    type: 'orders',
    title: 'Express Delivery Available ⚡',
    body: 'Need your dress fast? Choose Express Delivery at checkout for 2–3 day delivery.',
    time: '1d ago',
    unread: true,
    icon: '🚚',
    action: { type: 'cart', label: 'View Cart' }
  },
  {
    id: 'notif-4',
    type: 'offers',
    title: 'Bridal Gowns Trending 👰',
    body: 'The Ivory Dream Bridal Gown reached 9.8k saves this week. See the details!',
    time: '2d ago',
    unread: false,
    icon: '💖',
    action: { type: 'modal', value: '77777777-7777-7777-7777-777777777707', label: 'View Gown' }
  }
];

let notifications = JSON.parse(localStorage.getItem('dp_notifications')) || DEFAULT_NOTIFICATIONS;
let currentNotifTab = 'all';

function saveNotifications() {
  localStorage.setItem('dp_notifications', JSON.stringify(notifications));
  updateNotifBadge();
}

function updateNotifBadge() {
  const unreadCount = notifications.filter(n => n.unread).length;
  const badge = document.getElementById('notifBadge');
  const countLabel = document.getElementById('notifUnreadCount');
  
  if (badge) {
    badge.textContent = unreadCount;
    badge.setAttribute('data-count', unreadCount);
    badge.style.display = unreadCount > 0 ? 'flex' : 'none';
  }
  if (countLabel) {
    countLabel.textContent = `${unreadCount} new`;
  }
}

function renderNotifications() {
  const list = document.getElementById('notifList');
  if (!list) return;

  const filtered = notifications.filter(n => {
    if (currentNotifTab === 'all') return true;
    if (currentNotifTab === 'offers') return n.type === 'offers';
    if (currentNotifTab === 'orders') return n.type === 'orders';
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="notif-empty">
        <div class="notif-empty-icon">🔔</div>
        <div class="notif-empty-title">You're all caught up!</div>
        <div class="notif-empty-desc">Check back later for new arrivals, exclusive discounts, and order updates.</div>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map(item => `
    <div class="notif-item ${item.unread ? 'unread' : ''}" data-id="${item.id}">
      <div class="notif-item-icon">${item.icon || '🔔'}</div>
      <div class="notif-item-content">
        <div class="notif-item-header">
          <span class="notif-item-title">${item.title}</span>
          <span class="notif-item-time">${item.time}</span>
        </div>
        <div class="notif-item-body">${item.body}</div>
        <div class="notif-item-actions">
          ${item.action ? `<button class="notif-action-btn" data-id="${item.id}">${item.action.label}</button>` : ''}
          <button class="notif-dismiss-btn" data-dismiss="${item.id}" title="Dismiss">✕</button>
        </div>
      </div>
    </div>
  `).join('');

  // Attach item click handlers
  list.querySelectorAll('.notif-item').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.notif-action-btn') || e.target.closest('.notif-dismiss-btn')) return;
      const id = el.dataset.id;
      markNotifAsRead(id);
    });
  });

  // Attach action button handlers
  list.querySelectorAll('.notif-action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const notif = notifications.find(n => n.id === id);
      if (!notif) return;
      markNotifAsRead(id);
      closeNotifDropdown();
      
      if (notif.action?.type === 'coupon') {
        if (navigator.clipboard) navigator.clipboard.writeText(notif.action.value);
        showToast(`Promo code "${notif.action.value}" copied! 🏷️`, 'success');
      } else if (notif.action?.type === 'category') {
        const catBtn = document.querySelector(`.chip[data-cat="${notif.action.value}"]`);
        if (catBtn) catBtn.click();
        const grid = document.getElementById('mainContent');
        if (grid) window.scrollTo({ top: grid.offsetTop - 80, behavior: 'smooth' });
      } else if (notif.action?.type === 'modal') {
        const dress = DRESSES.find(d => String(d.id) === String(notif.action.value));
        if (dress) openModal(dress);
      } else if (notif.action?.type === 'cart') {
        openCartDrawer();
      }
    });
  });

  // Attach dismiss handlers
  list.querySelectorAll('.notif-dismiss-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.dismiss;
      dismissNotification(id);
    });
  });
}

function markNotifAsRead(id) {
  const notif = notifications.find(n => n.id === id);
  if (notif && notif.unread) {
    notif.unread = false;
    saveNotifications();
    renderNotifications();
  }
}

function markAllNotifsAsRead() {
  notifications.forEach(n => n.unread = false);
  saveNotifications();
  renderNotifications();
  showToast('All notification logs marked as read');
}

function dismissNotification(id) {
  notifications = notifications.filter(n => n.id !== id);
  saveNotifications();
  renderNotifications();
}

function clearAllNotifications() {
  notifications = [];
  saveNotifications();
  renderNotifications();
  showToast('All notification logs cleared');
}

function toggleNotifDropdown() {
  const dropdown = document.getElementById('notifDropdown');
  if (!dropdown) return;
  const isOpen = dropdown.classList.contains('open');
  if (isOpen) {
    closeNotifDropdown();
  } else {
    dropdown.classList.add('open');
    renderNotifications();
  }
}

function closeNotifDropdown() {
  const dropdown = document.getElementById('notifDropdown');
  if (dropdown) dropdown.classList.remove('open');
}

function ensureNotificationElements() {
  const notifBtn = document.getElementById('notifBtn');
  if (!notifBtn) return;

  let wrapper = document.getElementById('notifWrapper');
  if (!wrapper && notifBtn.parentElement) {
    wrapper = document.createElement('div');
    wrapper.className = 'notif-wrapper';
    wrapper.id = 'notifWrapper';
    notifBtn.parentElement.insertBefore(wrapper, notifBtn);
    wrapper.appendChild(notifBtn);
  }

  let badge = document.getElementById('notifBadge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'notif-badge';
    badge.id = 'notifBadge';
    badge.textContent = '0';
    notifBtn.appendChild(badge);
  }

  let dropdown = document.getElementById('notifDropdown');
  if (!dropdown && wrapper) {
    dropdown = document.createElement('div');
    dropdown.className = 'notif-dropdown';
    dropdown.id = 'notifDropdown';
    dropdown.setAttribute('aria-label', 'Notification Center');
    dropdown.innerHTML = `
      <div class="notif-header">
        <div class="notif-header-title">
          <span>Notification Logs</span>
          <span class="notif-header-count" id="notifUnreadCount">0 new</span>
        </div>
        <div class="notif-header-actions">
          <button class="notif-mark-read-btn" id="notifMarkReadBtn">Mark all read</button>
        </div>
      </div>
      <div class="notif-tabs">
        <button class="notif-tab active" data-tab="all">All Logs</button>
        <button class="notif-tab" data-tab="offers">Offers & Drops</button>
        <button class="notif-tab" data-tab="orders">Orders</button>
      </div>
      <div class="notif-list" id="notifList"></div>
      <div class="notif-footer">
        <button class="notif-clear-all-btn" id="notifClearAllBtn">Clear all logs</button>
      </div>
    `;
    wrapper.appendChild(dropdown);
  }
}

function initNotificationCenter() {
  ensureNotificationElements();

  const notifBtn = document.getElementById('notifBtn');
  const markReadBtn = document.getElementById('notifMarkReadBtn');
  const clearAllBtn = document.getElementById('notifClearAllBtn');
  const tabs = document.querySelectorAll('.notif-tab');

  if (notifBtn) {
    // Remove duplicate old listeners if any
    notifBtn.onclick = (e) => {
      e.stopPropagation();
      toggleNotifDropdown();
    };
  }

  if (markReadBtn) {
    markReadBtn.onclick = (e) => {
      e.stopPropagation();
      markAllNotifsAsRead();
    };
  }

  if (clearAllBtn) {
    clearAllBtn.onclick = (e) => {
      e.stopPropagation();
      clearAllNotifications();
    };
  }

  tabs.forEach(tab => {
    tab.onclick = (e) => {
      e.stopPropagation();
      document.querySelectorAll('.notif-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentNotifTab = tab.dataset.tab;
      renderNotifications();
    };
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('notifWrapper');
    if (wrapper && !wrapper.contains(e.target)) {
      closeNotifDropdown();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNotifDropdown();
    }
  });

  updateNotifBadge();
}

// ============================================================
// MISC NAV BUTTONS & AUTH
// ============================================================
function initNavButtons() {
  const logoBtn = document.getElementById('logoBtn');
  if (logoBtn) {
    logoBtn.addEventListener('click', e => {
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
}

async function initAuthUI() {
  const avatarBtn = document.getElementById('avatarBtn');
  if (!avatarBtn) return;
  const user = await getCurrentUser();
  if (user) {
    const initial = (user.user_metadata?.first_name?.[0] || user.email?.[0] || 'U').toUpperCase();
    avatarBtn.innerHTML = `<div class="user-avatar-initial" style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.9rem;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.15);" title="${user.email} (Click to Sign Out)">${initial}</div>`;
    avatarBtn.href = '#';
    avatarBtn.onclick = async (e) => {
      e.preventDefault();
      if (confirm(`Signed in as ${user.email}.\n\nWould you like to sign out?`)) {
        await sbClient.auth.signOut();
        showToast('Signed out successfully');
        setTimeout(() => window.location.reload(), 800);
      }
    };
  } else {
    avatarBtn.href = 'login.html';
    avatarBtn.title = 'Sign In';
  }
}

// ============================================================
// INIT
// ============================================================
async function fetchDresses() {
  const { data, error } = await sbClient
    .from('products')
    .select(`
      id, title, price_in_inr, original_price_in_inr, description, image_url, 
      in_stock, rating, reviews_count, saves, views,
      designers ( name, handle, avatar_url ),
      categories ( slug ),
      product_tags ( tag_name )
    `);

  if (error) {
    console.error("Error fetching dresses:", error);
    return;
  }

  DRESSES = data.map(d => ({
    id: d.id,
    title: sanitizeTitle(d.title),
    price: '₹' + d.price_in_inr.toLocaleString('en-IN'),
    originalPrice: d.original_price_in_inr ? '₹' + d.original_price_in_inr.toLocaleString('en-IN') : null,
    category: d.categories ? d.categories.slug : 'casual',
    desc: d.description,
    tags: (d.product_tags || []).map(t => t.tag_name),
    image: d.image_url,
    designer: d.designers ? d.designers.name : 'Unknown',
    designerHandle: d.designers ? d.designers.handle : '@unknown',
    designerAvatar: d.designers ? d.designers.avatar_url : '',
    saves: d.saves,
    views: d.views,
    height: Math.floor(Math.random() * (480 - 320 + 1)) + 320, // Keep masonry heights random for UI
    inStock: d.in_stock,
    rating: parseFloat(d.rating),
    reviews: d.reviews_count,
  }));
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    updateCartBadge();
    updateWishlistBadge();
    initDarkMode();
    initNavScroll();
    initChips();
    initSearch();
    initNavPills();
    initModal();
    initNavButtons();
    initNotificationCenter();
    initCartDrawer();
    initWishlistDrawer();
    initAuthUI();

    await fetchDresses();
    await loadStateFromDB();
    renderGrid(getFilteredDresses());

    const loadMoreArea = document.getElementById('loadMoreArea');
    if (loadMoreArea) {
      loadMoreArea.style.display = 'none';
    }
  } catch (err) {
    console.error("Initialization error:", err);
    const loadMoreArea = document.getElementById('loadMoreArea');
    if (loadMoreArea) {
      loadMoreArea.innerHTML = '<div style="color:red; text-align:center; padding: 20px;">Error: ' + err.message + '</div>';
    }
  }
});



