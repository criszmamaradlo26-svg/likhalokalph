const products = [
  {
    id: "woven-tote",
    name: "Handwoven Market Tote",
    category: "Bags",
    description: "A roomy, locally crafted everyday bag.",
    price: 850,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: "beaded-earrings",
    name: "Sunrise Beaded Earrings",
    category: "Accessories",
    description: "Colorful handmade earrings for every day.",
    price: 420,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: "artisan-tablea",
    name: "Artisan Tablea Set",
    category: "Food",
    description: "Rich local cacao for a comforting cup.",
    price: 380,
    image: "https://images.unsplash.com/photo-1548907040-4d42bfc8a0b7?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: "botanical-soap",
    name: "Botanical Soap Set",
    category: "Self-care",
    description: "A gentle, plant-inspired self-care set.",
    price: 560,
    image: "https://images.unsplash.com/photo-1600428853876-fb5a850b444f?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: "woven-pouch",
    name: "Everyday Woven Pouch",
    category: "Bags",
    description: "A small handwoven pouch for daily essentials.",
    price: 490,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: "coastal-bracelet",
    name: "Coastal Shell Bracelet",
    category: "Accessories",
    description: "A simple accessory inspired by the sea.",
    price: 350,
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=85"
  }
];

const gameProducts = [
  { id: "ml-diamonds", name: "Mobile Legends Diamonds", description: "A demo digital top-up for your next match.", price: 150 },
  { id: "roblox-credit", name: "Roblox Credit", description: "Digital credit for your next Roblox adventure.", price: 250 },
  { id: "steam-wallet", name: "Steam Wallet Code", description: "Add funds to your Steam Wallet.", price: 500 }
];

const premiumProducts = [
  { id: "music-month", name: "Music Streaming — 1 Month", description: "A demo one-month digital subscription.", price: 199 },
  { id: "video-month", name: "Video Streaming — 1 Month", description: "A demo one-month entertainment subscription.", price: 249 },
  { id: "cloud-month", name: "Cloud Storage — 1 Month", description: "A demo one-month cloud storage plan.", price: 129 }
];

const money = amount => new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP"
}).format(amount);

let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("likhalokal-cart") || "[]");
    return Array.isArray(saved) ? saved.filter(item =>
      item && typeof item.id === "string" && Number.isFinite(item.price) && Number.isInteger(item.quantity)
    ) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("likhalokal-cart", JSON.stringify(cart));
  } catch {
    // Cart remains usable for this page session if browser storage is unavailable.
  }
}

function makeProductCard(item, digital = false) {
  const card = document.createElement("article");
  card.className = digital ? "digital-card" : "product-card";

  if (!digital) {
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;
    image.loading = "lazy";
    image.onerror = () => { image.hidden = true; };
    card.append(image);
  }

  const title = document.createElement("h3");
  title.textContent = item.name;
  const description = document.createElement("p");
  description.textContent = item.description;
  const price = document.createElement("div");
  price.className = "price";
  price.textContent = money(item.price);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card-btn";
  button.textContent = "Add to Cart";
  button.addEventListener("click", () => addToCart(item));

  card.append(title, description, price, button);
  return card;
}

function renderProducts(category = "All") {
  const container = document.getElementById("products");
  if (!container) return;
  container.replaceChildren();
  const visibleProducts = category === "All"
    ? products
    : products.filter(product => product.category === category);
  visibleProducts.forEach(product => container.append(makeProductCard(product)));
}

function renderDigitalProducts(items, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.replaceChildren();
  items.forEach(item => container.append(makeProductCard(item, true)));
}

function filterProducts(category, button) {
  renderProducts(category);
  document.querySelectorAll(".filters button").forEach(filterButton => {
    const active = filterButton === button;
    filterButton.classList.toggle("active", active);
    filterButton.setAttribute("aria-pressed", String(active));
  });
}

function addToCart(item) {
  const existing = cart.find(cartItem => cartItem.id === item.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...item, quantity: 1 });
  saveCart();
  updateCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById("cart-count");
  if (countElement) countElement.textContent = count;

  const container = document.getElementById("cart-items");
  if (container) {
    container.replaceChildren();
    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-cart";
      empty.textContent = "Your shopping bag is empty. Explore the collection to find something you love.";
      container.append(empty);
    }

    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-row";
      const details = document.createElement("p");
      details.textContent = `${item.name} × ${item.quantity} — ${money(item.price * item.quantity)}`;
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "secondary-btn";
      removeButton.textContent = "Remove";
      removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);
      removeButton.addEventListener("click", () => removeFromCart(item.id));
      row.append(details, removeButton);
      container.append(row);
    });
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const contribution = subtotal * 0.05;
  const subtotalElement = document.getElementById("subtotal");
  const charityElement = document.getElementById("charity");
  const totalElement = document.getElementById("total");
  const charityTotalElement = document.getElementById("charity-total");
  if (subtotalElement) subtotalElement.textContent = money(subtotal);
  if (charityElement) charityElement.textContent = money(contribution);
  // Charity is a share of eligible sales, not an extra customer fee.
  if (totalElement) totalElement.textContent = money(subtotal);
  if (charityTotalElement) charityTotalElement.textContent = `Your projected charity contribution: ${money(contribution)}`;
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCart();
}

function showCart() {
  updateCart();
  showModal("cart-modal");
}

function showLogin() {
  showModal("login-modal");
}

function showModal(id) {
  closeModals();
  const modal = document.getElementById(id);
  if (modal) modal.style.display = "flex";
}

function closeModals() {
  document.querySelectorAll(".modal").forEach(modal => { modal.style.display = "none"; });
}

function register() {
  setLoginMessage("Registration is a front-end demo. Connect a secure authentication service to create an account.");
}

function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  if (!email || !password) {
    setLoginMessage("Enter your email address and password.");
    return;
  }
  setLoginMessage("Demo only: no account was accessed and your password was not sent or stored.");
}

function setLoginMessage(message) {
  const element = document.getElementById("login-message");
  if (element) element.textContent = message;
}

function checkout() {
  if (cart.length === 0) {
    showCart();
    return;
  }
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("checkout-total").textContent = `Demo order total: ${money(subtotal)}. No payment will be taken.`;
  showModal("checkout-modal");
}

function placeOrder() {
  if (cart.length === 0) {
    closeModals();
    return;
  }
  const paymentMethod = document.getElementById("payment").value;
  cart = [];
  saveCart();
  updateCart();
  closeModals();
  window.alert(`Demo order placed using ${paymentMethod}. No payment was taken.`);
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModals();
});

renderProducts();
renderDigitalProducts(gameProducts, "game-products");
renderDigitalProducts(premiumProducts, "premium-products");
updateCart();
