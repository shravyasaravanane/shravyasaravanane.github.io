/* ============================================================
   main.js — Travel Explorer Global JavaScript
   Cart, Wishlist, Scroll Animations, Nav, Toast, Transitions
   ============================================================ */

/* ──────────────────────────────────────────
   DESTINATION DATA
   Central data store — edit prices/details here
────────────────────────────────────────── */
const DESTINATIONS = [
  {
    id: 'goa',
    name: 'Goa',
    tag: 'Beach Paradise · India',
    price: 25000,
    days: 4, nights: 3,
    hotel: '3-Star Beach Resort',
    meals: 'Breakfast Included',
    transport: 'Airport Transfers',
    img: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=600&q=80',
    badge: 'Popular'
  },
  {
    id: 'paris',
    name: 'Paris',
    tag: 'City of Love · France',
    price: 120000,
    days: 7, nights: 6,
    hotel: '4-Star Boutique Hotel',
    meals: 'Breakfast & Dinner',
    transport: 'Metro Pass Included',
    img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80',
    badge: 'Best Seller'
  },
  {
    id: 'bali',
    name: 'Bali',
    tag: 'Tropical Beauty · Indonesia',
    price: 75000,
    days: 5, nights: 4,
    hotel: 'Beach Resort',
    meals: 'All Meals Included',
    transport: 'Private Villa Transfers',
    img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80',
    badge: 'Trending'
  },
  {
    id: 'japan',
    name: 'Japan',
    tag: 'Cherry Blossom · Asia',
    price: 150000,
    days: 8, nights: 7,
    hotel: '5-Star City Hotel',
    meals: 'Breakfast Included',
    transport: 'Shinkansen Pass',
    img: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80',
    badge: 'Premium'
  },
  {
    id: 'nepal',
    name: 'Nepal',
    tag: 'Himalayan Beauty · Asia',
    price: 45000,
    days: 6, nights: 5,
    hotel: 'Mountain Lodge',
    meals: 'Full Board',
    transport: 'Kathmandu Pickup',
    img: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
    badge: null
  },
  {
    id: 'vietnam',
    name: 'Vietnam',
    tag: 'Marble Mountains · Asia',
    price: 65000,
    days: 6, nights: 5,
    hotel: 'Luxury Hotel',
    meals: 'Breakfast Included',
    transport: 'Guided Tour',
    img: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80',
    badge: null
  },
  {
    id: 'america',
    name: 'America',
    tag: 'Modern Wonder · USA',
    price: 200000,
    days: 8, nights: 7,
    hotel: '5-Star Hotel',
    meals: 'Breakfast Included',
    transport: 'Domestic Flights',
    img: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=600&q=80',
    badge: 'Luxury'
  },
  {
    id: 'southkorea',
    name: 'South Korea',
    tag: 'Hanbok & Hangul · Asia',
    price: 95000,
    days: 7, nights: 6,
    hotel: '4-Star City Hotel',
    meals: 'Breakfast Included',
    transport: 'KTX Rail Pass',
    img: 'https://images.unsplash.com/photo-1538485399081-7c89759f4f1b?w=600&q=80',
    badge: null
  }
];

/* ──────────────────────────────────────────
   CART MODULE
────────────────────────────────────────── */
let cart = JSON.parse(localStorage.getItem('te_cart') || '[]');

function saveCart() {
  localStorage.setItem('te_cart', JSON.stringify(cart));
  updateCartUI();
}

function addToCart(destId) {
  const dest = DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;
  const existing = cart.find(i => i.id === destId);
  if (existing) {
    showToast('⚠️ ' + dest.name + ' is already in your cart', 'warning');
    return;
  }
  cart.push({ ...dest });
  saveCart();
  showToast('🛒 ' + dest.name + ' added to cart!', 'success');
  // Animate the cart button
  const btn = document.querySelector(`[data-cart-id="${destId}"]`);
  if (btn) {
    btn.classList.add('added');
    btn.innerHTML = '✓ Added';
  }
}

function removeFromCart(destId) {
  cart = cart.filter(i => i.id !== destId);
  saveCart();
  renderCartItems();
  showToast('Removed from cart', 'error');
  // Reset add-to-cart button if on destinations page
  const btn = document.querySelector(`[data-cart-id="${destId}"]`);
  if (btn) {
    btn.classList.remove('added');
    btn.innerHTML = '🛒 Add to Cart';
  }
}

function clearCart() {
  cart = [];
  saveCart();
  renderCartItems();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price, 0);
}

function updateCartUI() {
  const count = cart.length;
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
  const totalEl = document.querySelector('.cart-total-amount');
  if (totalEl) totalEl.textContent = '₹' + getCartTotal().toLocaleString('en-IN');
}

function renderCartItems() {
  const container = document.getElementById('cart-items-list');
  if (!container) return;
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🧳</div>
        <p>Your cart is empty.<br>Add some destinations!</p>
      </div>`;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.img}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-details">${item.days}D/${item.nights}N · ${item.hotel}</div>
        </div>
        <span class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</span>
        <button class="cart-item-remove" onclick="removeFromCart('${item.id}')" title="Remove">✕</button>
      </div>
    `).join('');
  }
  updateCartUI();
}

/* Cart Drawer open/close */
function openCart() {
  document.getElementById('cart-drawer')?.classList.add('open');
  document.getElementById('cart-overlay')?.classList.add('open');
  renderCartItems();
}
function closeCart() {
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.getElementById('cart-overlay')?.classList.remove('open');
}

/* Checkout from cart → payment page */
function cartCheckout() {
  if (cart.length === 0) { showToast('Your cart is empty!', 'error'); return; }
  // Store all cart items for multi-item payment
  localStorage.setItem('te_checkout', JSON.stringify({
    items: cart,
    total: getCartTotal()
  }));
  window.location.href = 'payment.html';
}

/* ──────────────────────────────────────────
   WISHLIST MODULE
────────────────────────────────────────── */
let wishlist = JSON.parse(localStorage.getItem('te_wishlist') || '[]');

function toggleWishlist(destId, btnEl) {
  const dest = DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;
  const idx = wishlist.indexOf(destId);
  if (idx === -1) {
    wishlist.push(destId);
    btnEl.classList.add('active');
    btnEl.title = 'Remove from wishlist';
    showToast('❤️ ' + dest.name + ' added to wishlist');
  } else {
    wishlist.splice(idx, 1);
    btnEl.classList.remove('active');
    btnEl.title = 'Add to wishlist';
    showToast('💔 Removed from wishlist');
  }
  localStorage.setItem('te_wishlist', JSON.stringify(wishlist));
}

function isWishlisted(destId) {
  return wishlist.includes(destId);
}

/* ──────────────────────────────────────────
   DESTINATION CARD RENDERER
────────────────────────────────────────── */
function renderDestCards(container, dests) {
  if (!container) return;
  container.innerHTML = dests.map((d, i) => `
    <div class="dest-card reveal" style="transition-delay:${i * 0.07}s">
      <div class="dest-card-img">
        <img src="${d.img}" alt="${d.name}" loading="lazy">
        ${d.badge ? `<span class="dest-card-badge">${d.badge}</span>` : ''}
        <button class="dest-card-wishlist ${isWishlisted(d.id) ? 'active' : ''}"
          onclick="toggleWishlist('${d.id}', this)"
          title="${isWishlisted(d.id) ? 'Remove from wishlist' : 'Add to wishlist'}">
          ${isWishlisted(d.id) ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="dest-card-body">
        <div class="dest-card-meta">
          <div class="dest-card-name">${d.name}</div>
          <div class="dest-card-price">₹${d.price.toLocaleString('en-IN')}</div>
        </div>
        <div class="dest-card-tag">${d.tag}</div>
        <div class="dest-stay-details">
          <span class="stay-pill"><span class="icon">📅</span>${d.days}D / ${d.nights}N</span>
          <span class="stay-pill"><span class="icon">🏨</span>${d.hotel}</span>
          <span class="stay-pill"><span class="icon">🍽️</span>${d.meals}</span>
          <span class="stay-pill"><span class="icon">🚌</span>${d.transport}</span>
        </div>
        <div class="dest-card-actions">
          <button class="btn-cart ${cart.find(c=>c.id===d.id) ? 'added' : ''}"
            data-cart-id="${d.id}"
            onclick="addToCart('${d.id}')">
            ${cart.find(c=>c.id===d.id) ? '✓ Added' : '🛒 Add to Cart'}
          </button>
          <button class="btn-buy" onclick="buyNow('${d.id}')">
            Book Now →
          </button>
        </div>
      </div>
    </div>
  `).join('');
  // Trigger scroll observer for new cards
  observeReveal();
}

/* ──────────────────────────────────────────
   BUY NOW (single item)
────────────────────────────────────────── */
function buyNow(destId) {
  const dest = DESTINATIONS.find(d => d.id === destId);
  if (!dest) return;
  localStorage.setItem('te_checkout', JSON.stringify({
    items: [dest],
    total: dest.price
  }));
  navigateTo('payment.html');
}

/* ──────────────────────────────────────────
   TOAST NOTIFICATION
────────────────────────────────────────── */
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s var(--ease) both';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

/* ──────────────────────────────────────────
   SCROLL REVEAL (Intersection Observer)
────────────────────────────────────────── */
function observeReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .stagger').forEach(el => observer.observe(el));
}

/* ──────────────────────────────────────────
   PAGE TRANSITIONS
────────────────────────────────────────── */
function navigateTo(href) {
  const overlay = document.getElementById('page-transition');
  if (!overlay) { window.location.href = href; return; }
  overlay.classList.add('in');
  setTimeout(() => { window.location.href = href; }, 280);
}

/* Intercept nav links for smooth transitions */
function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;
    link.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(href);
    });
  });
}

/* ──────────────────────────────────────────
   NAV — active link highlight
────────────────────────────────────────── */
function highlightActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const linkPage = link.getAttribute('href');
    if (linkPage === page) link.classList.add('active');
  });
}

/* ──────────────────────────────────────────
   SESSION CHECK (logout button)
────────────────────────────────────────── */
function initSession() {
  const session = sessionStorage.getItem('te_session') || localStorage.getItem('te_remember');
  const loginBtn  = document.getElementById('nav-login-btn');
  const logoutBtn = document.getElementById('nav-logout-btn');
  if (!loginBtn || !logoutBtn) return;
  if (session) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'inline-block';
    try {
      const data = JSON.parse(session);
      const hero = document.querySelector('.hero-greeting');
      if (hero && data.fullname) hero.textContent = 'Welcome back, ' + data.fullname.split(' ')[0] + ' ✈️';
    } catch(e) {}
  } else {
    loginBtn.style.display = 'inline-block';
    logoutBtn.style.display = 'none';
  }
}

function logout() {
  sessionStorage.removeItem('te_session');
  localStorage.removeItem('te_remember');
  window.location.href = 'login.html';
}

/* ──────────────────────────────────────────
   MOBILE NAV TOGGLE
────────────────────────────────────────── */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links  = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
    toggle.textContent = links.classList.contains('open') ? '✕' : '☰';
  });
}

/* ──────────────────────────────────────────
   COUNTER ANIMATION (hero stats)
────────────────────────────────────────── */
function animateCounters() {
  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current) + suffix;
    }, 16);
  });
}

/* ──────────────────────────────────────────
   INIT (runs on every page)
────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Fade in page
  const overlay = document.getElementById('page-transition');
  if (overlay) { overlay.classList.remove('in'); overlay.classList.add('out'); }

  updateCartUI();
  observeReveal();
  highlightActiveNav();
  initMobileNav();
  initSession();
  initPageTransitions();

  // Cart drawer events
  document.getElementById('cart-overlay')?.addEventListener('click', closeCart);
});
