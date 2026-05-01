const CONTACT_EMAIL = "essent.chat@gmail.com";

const products = [
  {
    id: "web-basica",
    name: "Web basica HTML",
    category: "web",
    price: 39.99,
    icon: "WEB",
    description: "Pagina sencilla, responsive y limpia para presentar una persona, marca o servicio."
  },
  {
    id: "web-avanzada",
    name: "Web avanzada HTML",
    category: "web",
    price: 59.99,
    icon: "PRO",
    description: "Mas secciones, mejor estructura visual y llamadas a la accion.",
    featured: true
  },
  {
    id: "web-pro",
    name: "Web muy pro HTML",
    category: "web",
    price: 119.99,
    icon: "MAX",
    description: "Acabado premium, animaciones suaves y enfoque fuerte en presentacion y ventas."
  },
  {
    id: "pdf-powerpoint",
    name: "PDF o PowerPoint premium",
    category: "documento",
    price: 11.99,
    icon: "DOC",
    description: "PDFs o presentaciones desde 11,99 EUR con diseno claro y profesional."
  },
  {
    id: "hora-ajustes",
    name: "Ajustes digitales por hora",
    category: "hora",
    price: 14.99,
    icon: "HR",
    description: "Cambios, mejoras, nuevas secciones y soporte digital contratado por hora."
  }
];

const categoryNames = {
  web: "Web",
  documento: "Documento",
  hora: "Por hora"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const productGrid = $("#productGrid");
const priceRange = $("#priceRange");
const priceValue = $("#priceValue");
const cartDrawer = $("#cartDrawer");
const cartItems = $("#cartItems");
const cartTotal = $("#cartTotal");
const cartCount = $("#cartCount");
const checkoutButton = $("#checkoutButton");
const downloadButton = $("#downloadButton");
const ticketButton = $("#ticketButton");
const paymentBox = $("#paymentBox");
const checkoutStatus = $("#checkoutStatus");
const navToggle = $(".nav-toggle");
const mainNav = $(".main-nav");
const authForm = $("#authForm");
const contactForm = $("#contactForm");
const contactSubmitButton = contactForm.querySelector('button[type="submit"]');
const authMessage = $("#authMessage");
const contactMessage = $("#contactMessage");
const sessionLine = $("#sessionLine");
const purchasedCount = $("#purchasedCount");
const ticketCount = $("#ticketCount");
const profileStatus = $("#profileStatus");
const purchaseHistory = $("#purchaseHistory");
const logoutButton = $("#logoutButton");
const chatbotToggle = $("#chatbotToggle");
const chatbotPanel = $("#chatbotPanel");
const chatbotClose = $("#chatbotClose");
const chatbotMessages = $("#chatbotMessages");
const chatbotForm = $("#chatbotForm");
const chatbotInput = $("#chatbotInput");

let activeFilter = "all";
let maxPrice = Number(priceRange.value);
let cart = [];
let currentUser = readStorage("essentUser", null);
let accounts = readStorage("essentAccounts", {});
let purchases = readStorage("essentPurchases", []);
let contactLeads = readStorage("essentContactLeads", []);
let lastTicket = null;

if (!currentUser || !currentUser.email) currentUser = null;
if (!accounts || Array.isArray(accounts) || typeof accounts !== "object") accounts = {};
if (!Array.isArray(purchases)) purchases = [];
if (!Array.isArray(contactLeads)) contactLeads = [];

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    try { localStorage.removeItem(key); } catch {}
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

function encodePassword(password) {
  return btoa(unescape(encodeURIComponent(String(password))));
}

function saveAccounts() {
  writeStorage("essentAccounts", accounts);
}

function savePurchases() {
  writeStorage("essentPurchases", purchases);
}

function saveContactLeads() {
  writeStorage("essentContactLeads", contactLeads);
}

function renderProducts() {
  const visibleProducts = products.filter((product) => {
    const byCategory = activeFilter === "all" || product.category === activeFilter;
    return byCategory && product.price <= maxPrice;
  });

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card${product.featured ? " featured" : ""}">
      <div class="product-top">
        <span class="tag">${categoryNames[product.category]}</span>
        ${product.featured ? '<span class="tag tag-hot">Recomendado</span>' : ""}
      </div>
      <span class="product-icon">${product.icon}</span>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="product-bottom">
        <strong class="price">${formatPrice(product.price)}</strong>
        <button class="btn btn-primary" type="button" data-add="${product.id}">Comprar</button>
      </div>
    </article>
  `).join("");

  if (!visibleProducts.length) {
    productGrid.innerHTML = '<p class="empty-state">No hay servicios con estos filtros.</p>';
  }
}

function renderCart() {
  cartCount.textContent = cart.length;
  cartTotal.textContent = formatPrice(cart.reduce((sum, item) => sum + item.price, 0));
  checkoutStatus.textContent = currentUser
    ? `Cuenta activa: ${currentUser.email}`
    : "Inicia sesion para poder pagar.";

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-state">El carrito esta vacio.</p>';
    paymentBox.hidden = true;
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div><strong>${escapeHTML(item.name)}</strong><p>${formatPrice(item.price)}</p></div>
      <button type="button" data-remove="${item.id}">Quitar</button>
    </div>
  `).join("");
}

function resetCheckout() {
  lastTicket = null;
  paymentBox.hidden = true;
  downloadButton.textContent = "Descargar ticket";
}

function userPurchases() {
  if (!currentUser) return [];
  return purchases.filter((purchase) => purchase.email === currentUser.email);
}

function renderUserPanel() {
  const orders = userPurchases();
  const itemCount = orders.reduce((sum, order) => sum + order.products.length, 0);
  sessionLine.textContent = currentUser ? `Sesion iniciada con ${currentUser.email}` : "Sin sesion iniciada";
  purchasedCount.textContent = itemCount;
  ticketCount.textContent = orders.length;
  profileStatus.textContent = currentUser ? "Activo" : "Sin cuenta";
  logoutButton.disabled = !currentUser;

  if (!orders.length) {
    purchaseHistory.innerHTML = '<p>No hay compras guardadas todavia.</p>';
    return;
  }

  purchaseHistory.innerHTML = orders.slice(-3).reverse().map((order) => `
    <article><strong>${escapeHTML(order.number)}</strong><span>${escapeHTML(order.total)} - ${escapeHTML(order.date)}</span></article>
  `).join("");
}

function buildTicket() {
  const number = `ESS-${Date.now().toString().slice(-8)}`;
  const date = new Date().toLocaleString("es-ES");
  const total = formatPrice(cart.reduce((sum, item) => sum + item.price, 0));
  const items = cart.map((item, index) => `${index + 1}. ${item.name} - ${formatPrice(item.price)}`).join("\n");
  const email = currentUser ? currentUser.email : "Sin cuenta";

  lastTicket = {
    number,
    date,
    email,
    total,
    products: cart.map((item) => item.name),
    content: [
      "========================================",
      "              ESSENT ESPANA",
      "              TICKET DE COMPRA",
      "========================================",
      `Ticket: ${number}`,
      `Fecha: ${date}`,
      `Cliente: ${email}`,
      "Metodo de pago: PayPal QR",
      "",
      "Servicios contratados:",
      items,
      "",
      `TOTAL: ${total}`,
      "",
      "Estado: pago declarado por el cliente.",
      "Essent contactara para confirmar detalles del proyecto.",
      "",
      CONTACT_EMAIL,
      "essent.employ@gmail.com",
      "========================================"
    ].join("\n")
  };

  purchases.push({
    number,
    date,
    email,
    total,
    products: lastTicket.products
  });
  savePurchases();
  renderUserPanel();
  return lastTicket.content;
}

function downloadTextFile(content, filename) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  cart.push(product);
  resetCheckout();
  renderCart();
  openCart();
}

function removeFromCart(id) {
  const index = cart.findIndex((item) => item.id === id);
  if (index >= 0) cart.splice(index, 1);
  resetCheckout();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (button) removeFromCart(button.dataset.remove);
});

$$(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".filter").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderProducts();
  });
});

priceRange.addEventListener("input", () => {
  maxPrice = Number(priceRange.value);
  priceValue.textContent = `${maxPrice} EUR`;
  renderProducts();
});

$$("[data-open-cart]").forEach((button) => button.addEventListener("click", openCart));
$$("[data-close-cart]").forEach((button) => button.addEventListener("click", closeCart));

cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCart();
});

checkoutButton.addEventListener("click", () => {
  if (!cart.length) {
    checkoutStatus.textContent = "Anade un servicio antes de pagar.";
    return;
  }

  if (!currentUser) {
    checkoutStatus.textContent = "Primero crea una cuenta o inicia sesion.";
    closeCart();
    $("#usuario").scrollIntoView({ behavior: "smooth" });
    return;
  }

  paymentBox.hidden = false;
  checkoutStatus.textContent = "Escanea el QR de PayPal y genera tu ticket al terminar.";
});

ticketButton.addEventListener("click", () => {
  if (!cart.length || !currentUser) {
    checkoutStatus.textContent = "Necesitas cuenta y servicios en el carrito.";
    return;
  }

  const ticket = lastTicket ? lastTicket.content : buildTicket();
  checkoutStatus.textContent = `Ticket generado: ${lastTicket.number}`;
  downloadButton.textContent = "Volver a descargar ticket";
  downloadTextFile(ticket, `${lastTicket.number}.txt`);
});

downloadButton.addEventListener("click", () => {
  if (!lastTicket) {
    checkoutStatus.textContent = "Primero genera el ticket.";
    return;
  }
  downloadTextFile(lastTicket.content, `${lastTicket.number}.txt`);
});

navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(authForm);
  const email = String(formData.get("email")).trim().toLowerCase();
  const password = String(formData.get("password"));
  const encodedPassword = encodePassword(password);
  const existing = accounts[email];

  if (existing && existing.password !== encodedPassword) {
    authMessage.textContent = "Contrasena incorrecta para esta cuenta.";
    return;
  }

  if (!existing) {
    accounts[email] = { email, password: encodedPassword, createdAt: new Date().toISOString() };
    saveAccounts();
    authMessage.textContent = `Cuenta creada: ${email}.`;
  } else {
    authMessage.textContent = `Sesion iniciada: ${email}.`;
  }

  currentUser = { email, createdAt: new Date().toISOString() };
  writeStorage("essentUser", currentUser);
  authForm.reset();
  renderCart();
  renderUserPanel();
});

logoutButton.addEventListener("click", () => {
  currentUser = null;
  removeStorage("essentUser");
  resetCheckout();
  authMessage.textContent = "Sesion cerrada.";
  renderCart();
  renderUserPanel();
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);

  if (String(formData.get("_honey") || "").trim()) {
    contactForm.reset();
    return;
  }

  const lead = {
    name: String(formData.get("name")).trim(),
    email: String(formData.get("email")).trim(),
    type: String(formData.get("type")).trim(),
    message: String(formData.get("message")).trim(),
    createdAt: new Date().toISOString()
  };
  contactLeads.push(lead);
  saveContactLeads();

  contactSubmitButton.disabled = true;
  contactSubmitButton.textContent = "Enviando...";
  contactMessage.textContent = "Enviando solicitud...";

  fetch(contactForm.action, {
    method: "POST",
    body: formData,
    headers: { Accept: "application/json" }
  })
    .then((response) => {
      if (!response.ok) throw new Error("Form submit failed");
      contactMessage.textContent = `Solicitud enviada a ${CONTACT_EMAIL}.`;
      contactForm.reset();
    })
    .catch(() => {
      contactMessage.textContent = `No se pudo enviar automatico. Copia guardada. Escribe a ${CONTACT_EMAIL}.`;
    })
    .finally(() => {
      contactSubmitButton.disabled = false;
      contactSubmitButton.textContent = "Enviar solicitud";
    });
});

function addChatMessage(text, type = "bot") {
  const message = document.createElement("div");
  message.className = `chat-message ${type}`;
  message.textContent = text;
  chatbotMessages.appendChild(message);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function getBotReply(text) {
  const message = text.toLowerCase();
  if (message.includes("web") || message.includes("html")) {
    return "Para una web personal recomendamos la Web avanzada de 59,99 EUR. Si quieres un acabado mas premium, el plan muy pro es mejor.";
  }
  if (message.includes("pdf") || message.includes("power") || message.includes("presentacion")) {
    return "Los PDFs y PowerPoints empiezan desde 11,99 EUR. Van bien para trabajos, propuestas y presentaciones comerciales.";
  }
  if (message.includes("precio") || message.includes("cuanto") || message.includes("coste")) {
    return "Web basica 39,99 EUR, web avanzada 59,99 EUR, web muy pro 119,99 EUR, PDF/PPT desde 11,99 EUR y ajustes desde 14,99 EUR por hora.";
  }
  if (message.includes("pago") || message.includes("paypal") || message.includes("ticket")) {
    return "Anade un servicio al carrito, inicia sesion, escanea el QR de PayPal y genera tu ticket.";
  }
  return `Te podemos orientar por aqui o por correo en ${CONTACT_EMAIL}.`;
}

function sendChat(text) {
  addChatMessage(text, "user");
  window.setTimeout(() => addChatMessage(getBotReply(text)), 250);
}

chatbotToggle.addEventListener("click", () => {
  const isOpen = chatbotPanel.hidden;
  chatbotPanel.hidden = !isOpen;
  chatbotToggle.setAttribute("aria-expanded", String(isOpen));
  if (isOpen && !chatbotMessages.children.length) {
    addChatMessage("Hola, somos Essent. Te ayudamos a elegir servicio y resolver dudas de pago.");
  }
});

chatbotClose.addEventListener("click", () => {
  chatbotPanel.hidden = true;
  chatbotToggle.setAttribute("aria-expanded", "false");
});

chatbotForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = chatbotInput.value.trim();
  if (!text) return;
  chatbotInput.value = "";
  sendChat(text);
});

$$("[data-chat-prompt]").forEach((button) => {
  button.addEventListener("click", () => sendChat(button.dataset.chatPrompt));
});

renderProducts();
renderCart();
renderUserPanel();
