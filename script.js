// Initialize Lucide icons
lucide.createIcons();

// --- State Management ---
let cart = [];
const CART_STORAGE_KEY = "lumiere_cart";

// Load cart from localStorage
const storedCart = localStorage.getItem(CART_STORAGE_KEY);
if (storedCart) {
  try {
    cart = JSON.parse(storedCart);
    updateUI();
  } catch (e) {
    console.error("Failed to parse cart", e);
    cart = [];
  }
}

// --- DOM Elements ---
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-drawer-overlay");
const cartItemsContainer = document.getElementById("cart-items");
const cartFooter = document.getElementById("cart-footer");
const emptyCartView = document.getElementById("empty-cart");
const cartBadge = document.getElementById("cart-count");
const mobileCartBadge = document.getElementById("mobile-cart-count");
const cartDrawerCount = document.getElementById("cart-drawer-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const navbar = document.getElementById("navbar");

// --- Cart Functions ---
function openCart() {
  cartDrawer.classList.remove("translate-x-full");
  cartOverlay.classList.remove("hidden");
  setTimeout(() => cartOverlay.classList.add("opacity-100"), 10);
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.add("translate-x-full");
  cartOverlay.classList.remove("opacity-100");
  setTimeout(() => cartOverlay.classList.add("hidden"), 500);
  document.body.style.overflow = "";
}

function updateUI() {
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  if (totalItems > 0) {
    cartBadge.textContent = totalItems;
    cartBadge.classList.remove("hidden");
    mobileCartBadge.textContent = totalItems;
    mobileCartBadge.classList.remove("hidden");
  } else {
    cartBadge.classList.add("hidden");
    mobileCartBadge.classList.add("hidden");
  }

  cartDrawerCount.textContent = cart.length;

  if (cart.length === 0) {
    emptyCartView.classList.remove("hidden");
    cartFooter.classList.add("hidden");
    cartItemsContainer.innerHTML = "";
    cartItemsContainer.appendChild(emptyCartView);
  } else {
    emptyCartView.classList.add("hidden");
    cartFooter.classList.remove("hidden");

    cartItemsContainer.innerHTML = "";
    cart.forEach((item) => {
      const itemEl = document.createElement("div");
      itemEl.className = "flex space-x-4";
      itemEl.innerHTML = `
        <div class="w-24 h-32 bg-brand-taupe/20 rounded-sm overflow-hidden flex-shrink-0">
          <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
        </div>
        <div class="flex-1 flex flex-col justify-between py-1">
          <div>
            <div class="flex justify-between items-start">
              <h3 class="text-[11px] uppercase tracking-widest font-bold">${item.name}</h3>
              <button class="remove-item text-brand-grey hover:text-brand-ink transition-colors" data-id="${item.id}">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
            <p class="text-xs text-brand-grey mt-1">$${item.price}</p>
          </div>
          <div class="flex items-center space-x-4">
            <div class="flex items-center border border-brand-taupe rounded-full px-3 py-1 space-x-4">
              <button class="qty-minus hover:opacity-50" data-id="${item.id}">
                <i data-lucide="minus" class="w-3 h-3"></i>
              </button>
              <span class="text-xs font-medium">${item.quantity}</span>
              <button class="qty-plus hover:opacity-50" data-id="${item.id}">
                <i data-lucide="plus" class="w-3 h-3"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      cartItemsContainer.appendChild(itemEl);
    });

    lucide.createIcons();

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  }

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  updateUI();
  openCart();
}

function updateQuantity(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter((entry) => entry.id !== id);
    }
  }
  updateUI();
}

function removeFromCart(id) {
  cart = cart.filter((entry) => entry.id !== id);
  updateUI();
}

// --- Event Listeners ---
window.addEventListener("scroll", () => {
  if (window.scrollY > 50) {
    navbar.classList.add("bg-brand-cream/80", "backdrop-blur-md", "py-3");
    navbar.classList.remove("bg-transparent", "py-4");
  } else {
    navbar.classList.remove("bg-brand-cream/80", "backdrop-blur-md", "py-3");
    navbar.classList.add("bg-transparent", "py-4");
  }
});

const menuToggle = document.getElementById("mobile-menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
const menuIcon = document.getElementById("menu-icon");
const closeIcon = document.getElementById("close-icon");

menuToggle.addEventListener("click", () => {
  const isOpen = !mobileMenu.classList.contains("hidden");
  if (isOpen) {
    mobileMenu.classList.add("hidden");
    menuIcon.classList.remove("hidden");
    closeIcon.classList.add("hidden");
    document.body.style.overflow = "";
  } else {
    mobileMenu.classList.remove("hidden");
    menuIcon.classList.add("hidden");
    closeIcon.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
});

document.getElementById("cart-button").addEventListener("click", openCart);
document.getElementById("mobile-cart-button").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.getElementById("start-shopping").addEventListener("click", closeCart);

cartItemsContainer.addEventListener("click", (e) => {
  const target = e.target.closest("button");
  if (!target) return;

  const id = parseInt(target.dataset.id, 10);
  if (target.classList.contains("qty-plus")) updateQuantity(id, 1);
  if (target.classList.contains("qty-minus")) updateQuantity(id, -1);
  if (target.classList.contains("remove-item")) removeFromCart(id);
});

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = e.target.closest(".product-card");
    const product = {
      id: parseInt(card.dataset.id, 10),
      name: card.dataset.name,
      price: parseFloat(card.dataset.price),
      image: card.dataset.image
    };
    addToCart(product);
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("opacity-0", "translate-y-4", "-translate-x-12", "translate-x-12");
        entry.target.classList.add("opacity-100", "translate-y-0", "translate-x-0");
      }
    });
  },
  { threshold: 0.1 }
);

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    const hero = document.getElementById("hero-content");
    hero.classList.remove("opacity-0", "translate-y-4");
    hero.classList.add("opacity-100", "translate-y-0");
  }, 100);

  document.querySelectorAll(".scroll-reveal-left, .scroll-reveal-right, .product-card").forEach((el) => {
    observer.observe(el);
  });
});
