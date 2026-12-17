'use strict';

const CATEGORY_DEFAULTS = [
  { id: 'pizzas', name: 'Pizzas', order: 1 },
  { id: 'hamburguesas', name: 'Hamburguesas', order: 2 },
  { id: 'lasana', name: 'Lasaña', order: 3 },
  { id: 'salchipapas', name: 'Salchipapas', order: 4 },
  { id: 'bebidas', name: 'Bebidas', order: 5 },
  { id: 'jugos-naturales', name: 'Jugos naturales', order: 6 }
];

const defaultCategoryIds = new Map(CATEGORY_DEFAULTS.map(category => [category.name.toLocaleLowerCase(), category.id]));
const PRODUCT_DEFAULTS = [
  ...pizzas, ...hamburguesas, ...lasana, ...salchipapas, ...bebidas, ...jugos
].map(product => ({
  ...product,
  categoria: defaultCategoryIds.get(product.categoria.toLocaleLowerCase()) || product.categoria,
  precio: product.precio ?? null,
  activo: product.activo !== false
}));
const PRODUCT_IMAGE_PATHS = new Set(PRODUCT_DEFAULTS.map(product => product.img));

const CATEGORY_KEY = 'rapideliCategorias';
const PRODUCT_KEY = 'rapideliProductos';
const CART_KEY = 'rapideliCart';
const SETTINGS_KEY = 'rapideliSettings';
const ADMIN_CREDENTIALS_KEY = 'rapideliAdminCredentials';
const DEFAULT_SETTINGS = {
  businessName: 'RAPIDELI',
  logo: '',
  contactPhone: '',
  whatsappNumber: '573195059272',
  address: '',
  welcomeText: 'Platos preparados al momento, ingredientes frescos y todo lo que te gusta en un solo lugar.',
  confirmationMessage: 'Tu pedido está listo para enviar por WhatsApp.'
};
const DEFAULT_ADMIN_CREDENTIALS = { username: 'admin', password: '1234' };
const IMAGE_DB_NAME = 'rapideli-images';
const IMAGE_STORE_NAME = 'product-images';
const money = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function readStorage(key, fallback) {
  const value = localStorage.getItem(key);
  if (value === null) return fallback;
  try {
    return JSON.parse(value);
  } catch (error) {
    console.error(`No se pudo interpretar el dato guardado "${key}".`, error);
    return fallback;
  }
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function normalizeCategories(saved) {
  const defaults = () => CATEGORY_DEFAULTS.map(item => ({
    ...item, active: true, image: '', order: item.order
  }));
  if (!Array.isArray(saved) || !saved.length) return defaults();
  const normalized = saved.map((item, index) => {
    const category = typeof item === 'object' && item ? item : {};
    const name = typeof item === 'string' ? item : category.name;
    const order = Number(category.order);
    return {
      id: category.id || `${slugify(name)}-${index}`,
      name: String(name || '').trim(),
      order: Number.isFinite(order) && order > 0 ? order : index + 1,
      active: category.active !== false,
      image: normalizeImagePath(category.image, '')
    };
  }).filter(item => item.name);
  return normalized.length ? normalized : defaults();
}

function normalizeImagePath(image, fallback, allowIndexedDb = true) {
  const path = String(image || '');
  return (allowIndexedDb && path.startsWith('idb:')) || path.startsWith('data:image/') || PRODUCT_IMAGE_PATHS.has(path)
    ? path
    : fallback;
}

let categories = normalizeCategories(readStorage(CATEGORY_KEY, null));
const categoryNames = new Map(categories.map(item => [item.name.toLocaleLowerCase(), item.id]));
function normalizeProducts(saved) {
  if (!Array.isArray(saved)) return PRODUCT_DEFAULTS.map(item => ({ ...item }));
  return saved.map((product, index) => {
    const id = Number(product.id) || index + 1;
    const initialProduct = PRODUCT_DEFAULTS.find(item => item.id === id);
    const defaultProduct = initialProduct || PRODUCT_DEFAULTS[index % PRODUCT_DEFAULTS.length];
    const categoryName = String(product.categoria || product.category || '');
    const categoryId = categories.some(item => item.id === categoryName)
      ? categoryName
      : categoryNames.get(categoryName.toLocaleLowerCase()) || categories[0].id;
    const savedPrice = Number(product.precio);
    const price = Number.isInteger(savedPrice) && savedPrice > 0
      ? savedPrice
      : initialProduct?.precio ?? null;
    return {
      id,
      nombre: String(product.nombre || product.name || '').trim(),
      descripcion: String(product.descripcion || product.description || '').trim(),
      categoria: categoryId,
      precio: Number.isInteger(price) && price > 0 ? price : null,
      img: normalizeImagePath(product.img, defaultProduct.img),
      fallbackImg: normalizeImagePath(product.fallbackImg, defaultProduct.img, false),
      activo: product.activo !== false && product.active !== false
    };
  }).filter(product => product.nombre);
}

let products = normalizeProducts(readStorage(PRODUCT_KEY, null));
const savedCart = readStorage(CART_KEY, []);
const savedSettings = readStorage(SETTINGS_KEY, {});
const settings = {
  ...DEFAULT_SETTINGS,
  ...(savedSettings && typeof savedSettings === 'object' && !Array.isArray(savedSettings) ? savedSettings : {})
};
const savedWhatsappDigits = String(settings.whatsappNumber || '').replace(/\D/g, '');
settings.whatsappNumber = savedWhatsappDigits.length >= 8 && savedWhatsappDigits.length <= 15
  ? savedWhatsappDigits
  : DEFAULT_SETTINGS.whatsappNumber;
settings.businessName = String(settings.businessName || DEFAULT_SETTINGS.businessName).trim();
settings.logo = normalizeImagePath(settings.logo, '');
const savedCredentials = readStorage(ADMIN_CREDENTIALS_KEY, {});
let adminCredentials = {
  ...DEFAULT_ADMIN_CREDENTIALS,
  ...(savedCredentials && typeof savedCredentials === 'object' && !Array.isArray(savedCredentials) ? savedCredentials : {})
};
adminCredentials.username = String(adminCredentials.username || DEFAULT_ADMIN_CREDENTIALS.username).trim();
adminCredentials.password = String(adminCredentials.password || DEFAULT_ADMIN_CREDENTIALS.password);
let cart = Array.isArray(savedCart) ? savedCart.map(item => ({
  productId: Number(item.productId ?? item.id),
  quantity: Math.max(1, Number(item.quantity ?? item.cantidad) || 1)
})).filter(item => products.some(product => product.id === item.productId)) : [];
let activeCategory = 'all';
let editingProductId = null;
let editingCategoryId = null;
let deletingCategoryId = null;
let adminAuthenticated = false;
const imageUrls = new Map();
let preparedOrder = null;
let orderAttachmentUrls = [];
let preparingOrder = false;
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function categoryName(id) {
  return categories.find(item => item.id === id)?.name || 'Sin categoría';
}

function hasPrice(product) {
  return product.precio !== null && Number.isFinite(product.precio) && product.precio > 0;
}

function formatPrice(price) {
  return price === null || !Number.isFinite(price) || price <= 0 ? 'P. Consultar' : `$${money.format(price)}`;
}

function persistCatalog() {
  try {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(ADMIN_CREDENTIALS_KEY, JSON.stringify(adminCredentials));
    return true;
  } catch (error) {
    console.error('No se pudieron guardar los cambios de RAPIDELI en este navegador.', error);
    notify('No se pudieron guardar los cambios. Revisa el almacenamiento del navegador.');
    return false;
  }
}

function notify(message) {
  const region = $('#toastRegion');
  if (!region) return;
  clearTimeout(toastTimer);
  region.replaceChildren();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.append(toast);
  toastTimer = setTimeout(() => toast.remove(), 3200);
}

function openImageDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Este navegador no permite almacenamiento de fotografías.'));
      return;
    }
    const request = indexedDB.open(IMAGE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        request.result.createObjectStore(IMAGE_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudo abrir la base local de fotografías.'));
  });
}

async function saveProductImage(productId, file) {
  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(IMAGE_STORE_NAME, 'readwrite');
    transaction.objectStore(IMAGE_STORE_NAME).put(file, String(productId));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error('No se pudo guardar la fotografía.'));
    transaction.onabort = () => reject(transaction.error || new Error('Se canceló el guardado de la fotografía.'));
  });
  db.close();
}

async function getProductImage(productId) {
  const db = await openImageDb();
  const blob = await new Promise((resolve, reject) => {
    const transaction = db.transaction(IMAGE_STORE_NAME, 'readonly');
    const request = transaction.objectStore(IMAGE_STORE_NAME).get(String(productId));
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error('No se pudo leer la fotografía guardada.'));
  });
  db.close();
  return blob;
}

async function deleteProductImage(productId) {
  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(IMAGE_STORE_NAME, 'readwrite');
    transaction.objectStore(IMAGE_STORE_NAME).delete(String(productId));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error('No se pudo eliminar la fotografía guardada.'));
    transaction.onabort = () => reject(transaction.error || new Error('Se canceló la eliminación de la fotografía.'));
  });
  db.close();
}

function applyImage(element, product) {
  if (!product.img.startsWith('idb:')) {
    element.src = product.img;
    return;
  }
  const cachedUrl = imageUrls.get(product.id);
  if (cachedUrl) {
    element.src = cachedUrl;
    return;
  }
  getProductImage(product.id).then(blob => {
    if (!blob) throw new Error(`No se encontró la fotografía guardada del producto ${product.nombre}.`);
    const url = URL.createObjectURL(blob);
    imageUrls.set(product.id, url);
    element.src = url;
  }).catch(error => {
    console.error('No se pudo cargar la fotografía personalizada.', error);
    if (product.fallbackImg) element.src = product.fallbackImg;
    else element.classList.add('image-unavailable');
  });
}

function renderCategories() {
  const filters = $('#categoryFilters');
  const activeCategories = categories.filter(category => category.active).sort((a, b) => a.order - b.order);
  const options = [{ id: 'all', name: 'Todos' }, ...activeCategories];
  if (!options.some(item => item.id === activeCategory)) activeCategory = 'all';
  filters.innerHTML = options.map(item => `
    <button class="category-chip${item.id === activeCategory ? ' active' : ''}" type="button"
      data-filter="${escapeHtml(item.id)}" aria-pressed="${item.id === activeCategory}">
      ${item.image ? `<img class="category-chip-image" data-category-image="${escapeHtml(item.id)}" alt="" loading="lazy">` : ''}
      ${escapeHtml(item.name)}
    </button>
  `).join('');
  $$('.category-chip-image', filters).forEach(image => {
    const category = activeCategories.find(item => item.id === image.dataset.categoryImage);
    if (category) applyImage(image, { id: `category-${category.id}`, img: category.image, fallbackImg: '' , nombre: category.name });
  });
}

function renderProducts() {
  const visible = products.filter(product => product.activo
    && categories.some(category => category.id === product.categoria && category.active)
    && (activeCategory === 'all' || product.categoria === activeCategory));
  const grid = $('#productsGrid');
  grid.innerHTML = visible.map(product => `
    <article class="product-card">
      <div class="product-photo-wrap">
        <img class="product-image" alt="${escapeHtml(product.nombre)}" loading="lazy">
        <span class="product-category">${escapeHtml(categoryName(product.categoria))}</span>
      </div>
      <div class="product-info">
        <h3 class="product-name">${escapeHtml(product.nombre)}</h3>
        <p class="product-description">${escapeHtml(product.descripcion)}</p>
        <div class="product-card-bottom">
          <p class="product-price">${escapeHtml(formatPrice(product.precio))}</p>
          <button class="button button-primary product-add" type="button" data-add="${product.id}">Agregar</button>
        </div>
      </div>
    </article>
  `).join('');
  $$('.product-image', grid).forEach((image, index) => applyImage(image, visible[index]));
  $('#productCount').textContent = `${visible.length} ${visible.length === 1 ? 'producto' : 'productos'}`;
  $('#emptyProducts').hidden = visible.length > 0;
}

function renderMenu() {
  renderCategories();
  renderProducts();
}

function cartQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function cartSubtotal(product, quantity) {
  return hasPrice(product) ? product.precio * quantity : null;
}

function renderCart() {
  const badge = $('#cartBadge');
  const count = cartQuantity();
  badge.textContent = String(count);
  badge.setAttribute('aria-label', `${count} ${count === 1 ? 'producto' : 'productos'} en el carrito`);
  $('#cartItemCount').textContent = count ? `(${count})` : '';
  const items = $('#cartItems');
  const validItems = cart.map(item => ({ item, product: products.find(product => product.id === item.productId) }))
    .filter(entry => entry.product);
  if (!validItems.length) {
    items.innerHTML = '<div class="cart-empty">Tu carrito está vacío. Elige algo rico del menú.</div>';
  } else {
    items.innerHTML = validItems.map(({ item, product }) => `
      <article class="cart-item">
        <img class="cart-item-image" alt="${escapeHtml(product.nombre)}">
        <div>
          <span class="cart-item-name">${escapeHtml(product.nombre)}</span>
          <span class="cart-item-price">${escapeHtml(formatPrice(product.precio))} c/u</span>
          <span class="cart-item-subtotal">Subtotal: ${escapeHtml(formatPrice(cartSubtotal(product, item.quantity)))}</span>
        </div>
        <div class="quantity-controls">
          <button class="quantity-button" type="button" data-quantity="-1" data-id="${product.id}" aria-label="Disminuir ${escapeHtml(product.nombre)}">−</button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-button" type="button" data-quantity="1" data-id="${product.id}" aria-label="Aumentar ${escapeHtml(product.nombre)}">+</button>
          <button class="remove-item" type="button" data-remove="${product.id}">Eliminar</button>
        </div>
      </article>
    `).join('');
    $$('.cart-item-image', items).forEach((image, index) => applyImage(image, validItems[index].product));
  }
  const totalKnown = validItems.every(({ product }) => hasPrice(product));
  const total = totalKnown ? validItems.reduce((sum, { item, product }) => sum + product.precio * item.quantity, 0) : null;
  $('#cartTotal').textContent = formatPrice(total);
  $('#cartNote').textContent = validItems.length && !totalKnown ? 'Algunos productos no tienen precio asignado; se confirmará el total al realizar el pedido.' : '';
  $('#checkoutBtn').disabled = validItems.length === 0;
}

function updateFooterContact() {
  const link = $('#footerWhatsapp');
  const whatsapp = String(settings.whatsappNumber || '').replace(/\D/g, '');
  link.href = `https://wa.me/${whatsapp}`;
  link.textContent = whatsapp ? `+${whatsapp}` : 'No configurado';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const phone = String(settings.contactPhone || '').trim();
  const phoneLink = $('#footerPhone');
  phoneLink.href = phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '#';
  phoneLink.textContent = phone || 'No configurado';
  $('#footerAddress').textContent = settings.address || '';
  $('#footerAddress').hidden = !settings.address;
}

function updateBusinessAppearance() {
  const businessName = String(settings.businessName || DEFAULT_SETTINGS.businessName).trim();
  $$('.brand-name').forEach(element => { element.textContent = businessName; });
  $$('.brand').forEach(element => { element.setAttribute('aria-label', `${businessName}, inicio`); });
  $$('.business-logo').forEach(image => {
    image.hidden = !settings.logo;
    if (settings.logo) applyImage(image, { id: 'business-logo', img: settings.logo, fallbackImg: 'img/favicon.jpg', nombre: 'Logo del negocio' });
  });
  $('#welcomeMessage').textContent = settings.welcomeText || DEFAULT_SETTINGS.welcomeText;
  $('#adminTitle').textContent = `Administración ${businessName}`;
  document.title = `${businessName} | Menú`;
  updateFooterContact();
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product || !product.activo) return;
  const existing = cart.find(item => item.productId === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ productId, quantity: 1 });
  persistCatalog();
  renderCart();
  notify(`${product.nombre} se agregó al carrito.`);
}

function changeQuantity(productId, amount) {
  const item = cart.find(entry => entry.productId === productId);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.productId !== productId);
  persistCatalog();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.productId !== productId);
  persistCatalog();
  renderCart();
}

function setBodyLock() {
  document.body.classList.toggle('is-locked',
    !$('#cartSidebar').hidden || !$('#orderModal').hidden || !$('#adminPanel').hidden
    || !$('#adminLogin').hidden || !$('#categoryDeleteModal').hidden);
}

function openCart() {
  $('#cartBackdrop').hidden = false;
  $('#cartSidebar').hidden = false;
  setBodyLock();
  $('#cartClose').focus();
}

function closeCart() {
  $('#cartBackdrop').hidden = true;
  $('#cartSidebar').hidden = true;
  setBodyLock();
}

function openOrderForm() {
  if (!cart.some(item => products.some(product => product.id === item.productId))) return;
  closeCart();
  $('#orderMessage').textContent = '';
  $('#orderModal').hidden = false;
  setBodyLock();
  $('#nombreCliente').focus();
}

function closeOrderForm() {
  if (preparingOrder) return;
  $('#orderModal').hidden = true;
  resetOrderShareStep();
  setBodyLock();
}

function resetOrderShareStep() {
  orderAttachmentUrls.forEach(url => URL.revokeObjectURL(url));
  orderAttachmentUrls = [];
  preparedOrder = null;
  $('#orderDetailsForm').hidden = false;
  $('#orderShareStep').hidden = true;
  $('#orderSharePhotos').replaceChildren();
  $('#shareOrderFilesBtn').hidden = true;
  $('#openWhatsappTextBtn').hidden = false;
  $('#clearCartAfterOrderBtn').hidden = true;
  $('#orderMessage').textContent = '';
}

async function getOrderImage(product) {
  let blob;
  if (product.img.startsWith('idb:')) {
    blob = await getProductImage(product.id);
    if (!blob) throw new Error(`No se encontró la fotografía de ${product.nombre}.`);
  } else {
    if (window.location.protocol === 'file:') {
      throw new Error('El navegador bloquea la lectura de fotos desde file://. Abre RAPIDELI con Live Server en http://127.0.0.1:5500/MENU%20INTERACTIVO.html.');
    }
    const isDataImage = /^data:image\//i.test(product.img);
    const imageUrl = isDataImage ? product.img : new URL(product.img, document.baseURI);
    if (!isDataImage && imageUrl.origin !== window.location.origin) {
      throw new Error(`La fotografía de ${product.nombre} no pertenece al mismo origen del menú: ${imageUrl.href}`);
    }
    let response;
    try {
      response = await fetch(isDataImage ? imageUrl : imageUrl.href);
    } catch (error) {
      console.error(`Falló la lectura HTTP de la fotografía de ${product.nombre}.`, error);
      throw new Error(`No se pudo leer la fotografía de ${product.nombre} desde ${imageUrl.href}. Comprueba que Live Server esté activo y que la ruta exista.`);
    }
    if (!response.ok) {
      throw new Error(`La fotografía de ${product.nombre} respondió HTTP ${response.status}: ${imageUrl.href}`);
    }
    blob = await response.blob();
  }
  if (!blob.type.startsWith('image/') || !blob.size) {
    throw new Error(`La fotografía de ${product.nombre} no produjo un archivo de imagen válido.`);
  }
  return blob;
}

async function fingerprintImage(blob, fallbackKey) {
  if (!window.crypto || !window.crypto.subtle) return fallbackKey;
  try {
    const digest = await window.crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  } catch (error) {
    console.warn('No se pudo comparar el contenido de las fotografías; se deduplicará por ruta.', error);
    return fallbackKey;
  }
}

function imageExtension(blob, path) {
  const extensions = {
    'image/avif': 'avif',
    'image/gif': 'gif',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/svg+xml': 'svg',
    'image/webp': 'webp'
  };
  if (extensions[blob.type]) return extensions[blob.type];
  const match = String(path).match(/\.([a-z0-9]+)(?:$|[?#])/i);
  return match ? match[1].toLowerCase() : 'img';
}

async function collectOrderAttachments(items) {
  const attachments = [];
  const seenImages = new Set();
  for (const item of items) {
    const product = products.find(entry => entry.id === item.productId);
    if (!product) throw new Error(`No se encontró el producto ${item.productId} del carrito; no se preparó el pedido.`);
    const blob = await getOrderImage(product);
    if (!blob.type.startsWith('image/') || !blob.size) {
      throw new Error(`El archivo de ${product.nombre} no es una fotografía válida.`);
    }
    const fallbackKey = product.img.startsWith('idb:') ? `${product.img}:${product.id}` : product.img;
    const fingerprint = await fingerprintImage(blob, fallbackKey);
    if (seenImages.has(fingerprint)) continue;
    seenImages.add(fingerprint);
    const filename = `rapideli-${product.id}-${slugify(product.nombre) || 'producto'}.${imageExtension(blob, product.img)}`;
    let file = null;
    try {
      if (typeof File === 'function') file = new File([blob], filename, { type: blob.type });
    } catch (error) {
      console.warn(`No se pudo preparar el archivo compartible de ${product.nombre}.`, error);
    }
    attachments.push({
      blob,
      file,
      filename,
      productName: product.nombre
    });
  }
  if (!attachments.length) throw new Error('No se encontraron fotografías para los productos del carrito.');
  return attachments;
}

function buildOrderMessage(items) {
  const lines = [
    `*NUEVO PEDIDO ${String(settings.businessName || DEFAULT_SETTINGS.businessName).toLocaleUpperCase()}*`,
    '',
    `*Cliente:* ${$('#nombreCliente').value.trim()}`,
    `*Dirección:* ${$('#direccionCliente').value.trim()}`,
    `*Teléfono de contacto:* ${$('#telefonoCliente').value.trim()}`,
    '',
    '*Productos:*'
  ];
  let totalKnown = true;
  let total = 0;
  items.forEach(item => {
    const product = products.find(entry => entry.id === item.productId);
    if (!product) return;
    const subtotal = cartSubtotal(product, item.quantity);
    if (subtotal === null) totalKnown = false;
    else total += subtotal;
    lines.push(`- ${product.nombre} x${item.quantity} | Unitario: ${formatPrice(product.precio)} | Subtotal: ${formatPrice(subtotal)}`);
  });
  lines.push('', `*Total:* ${totalKnown ? formatPrice(total) : 'P. Consultar (confirmar precios)'}`);
  return lines.join('\n');
}

function showOrderShareStep() {
  const list = $('#orderSharePhotos');
  list.replaceChildren();
  orderAttachmentUrls.forEach(url => URL.revokeObjectURL(url));
  orderAttachmentUrls = [];
  preparedOrder.attachments.forEach(attachment => {
    const url = URL.createObjectURL(attachment.blob);
    orderAttachmentUrls.push(url);
    const row = document.createElement('div');
    row.className = 'order-photo-card';
    const preview = document.createElement('img');
    preview.src = url;
    preview.alt = `Fotografía de ${attachment.productName}`;
    const name = document.createElement('span');
    name.textContent = attachment.productName;
    const download = document.createElement('a');
    download.className = 'order-photo-download';
    download.href = url;
    download.download = attachment.filename;
    download.textContent = 'Descargar foto';
    row.append(preview, name, download);
    list.append(row);
  });
  const shareFilesBtn = $('#shareOrderFilesBtn');
  let canShareFiles = false;
  if (preparedOrder.attachments.every(item => item.file)
    && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
    try {
      canShareFiles = navigator.canShare({ files: preparedOrder.attachments.map(item => item.file) });
    } catch (error) {
      console.warn('Este navegador no pudo validar los archivos para compartir.', error);
    }
  }
  shareFilesBtn.hidden = !canShareFiles;
  shareFilesBtn.textContent = `Compartir ${preparedOrder.attachments.length} ${preparedOrder.attachments.length === 1 ? 'foto' : 'fotos'} y pedido`;
  $('#orderShareInstructions').textContent = canShareFiles
    ? 'Pulsa “Compartir fotos y pedido” y selecciona WhatsApp en el menú del dispositivo. Comprueba que aparezcan todas las fotos y el texto antes de pulsar Enviar. El enlace alternativo abre solo el texto; si WhatsApp no admite archivos desde el menú, descarga las fotos y adjúntalas manualmente.'
    : 'Este navegador no permite compartir varios archivos directamente. Descarga las fotos de esta lista y abre WhatsApp solo con el texto; adjunta allí los archivos descargados antes de enviarlo.';
  $('#openWhatsappTextBtn').href = `https://wa.me/${preparedOrder.phone}?text=${encodeURIComponent(preparedOrder.message)}`;
  $('#clearCartAfterOrderBtn').hidden = true;
  $('#orderDetailsForm').hidden = true;
  $('#orderShareStep').hidden = false;
}

async function shareOrderFiles() {
  if (!preparedOrder) return;
  try {
    await navigator.share({
      files: preparedOrder.attachments.map(item => item.file),
      title: `Pedido ${settings.businessName || DEFAULT_SETTINGS.businessName}`,
      text: preparedOrder.message
    });
    $('#orderShareInstructions').textContent = 'El menú para compartir terminó. Comprueba en WhatsApp que el texto y todas las fotos estén adjuntos y pulsa Enviar. Esta página no puede verificar la recepción; cuando confirmes el envío, podrás vaciar el carrito.';
    $('#clearCartAfterOrderBtn').hidden = false;
  } catch (error) {
    if (error.name === 'AbortError') {
      $('#orderShareInstructions').textContent = 'Compartir se canceló y no se envió desde este paso. Puedes descargar las fotos y adjuntarlas manualmente en WhatsApp.';
      return;
    }
    console.error('No se pudieron compartir directamente las fotos del pedido.', error);
    $('#orderShareInstructions').textContent = 'No fue posible compartir las fotos directamente. Descarga cada foto, abre WhatsApp con el pedido y adjunta los archivos antes de enviarlo.';
  }
}

function showTextOnlyWhatsAppFallback() {
  if (!preparedOrder) return;
  $('#orderShareInstructions').textContent = 'WhatsApp se abrió con el texto del pedido solamente. Descarga y adjunta manualmente cada foto antes de enviarlo. La página no puede verificar el envío.';
  $('#clearCartAfterOrderBtn').hidden = false;
}

function markOrderSentAndClearCart() {
  if (!preparedOrder || !window.confirm('Confirma que ya enviaste el pedido por WhatsApp. Se vaciará el carrito guardado en este navegador.')) return;
  const previousCart = cart;
  cart = [];
  if (!persistCatalog()) {
    cart = previousCart;
    renderCart();
    return;
  }
  renderCart();
  closeOrderForm();
  notify('Carrito vaciado. El envío fue confirmado por el cliente.');
}

async function submitOrder(event) {
  event.preventDefault();
  if (preparingOrder) return;
  const validItems = cart.filter(item => products.some(product => product.id === item.productId));
  if (!validItems.length) {
    notify('Agrega productos antes de finalizar el pedido.');
    closeOrderForm();
    return;
  }
  const phone = String(settings.whatsappNumber || '').replace(/\D/g, '');
  if (phone.length < 8 || phone.length > 15) {
    $('#orderMessage').textContent = 'El negocio aún no tiene un número de WhatsApp válido configurado.';
    return;
  }
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  resetOrderShareStep();
  preparingOrder = true;
  const submitButton = $('#orderForm button[type="submit"]');
  const dismissButtons = [$('#modalClose'), $('#cancelOrderBtn')];
  submitButton.disabled = true;
  dismissButtons.forEach(button => { button.disabled = true; });
  $('#orderMessage').textContent = 'Preparando las fotografías del pedido…';
  try {
    const attachments = await collectOrderAttachments(validItems);
    preparedOrder = {
      attachments,
      message: buildOrderMessage(validItems),
      phone
    };
    showOrderShareStep();
  } catch (error) {
    console.error('No se pudieron preparar las fotografías del pedido.', error);
    resetOrderShareStep();
    $('#orderMessage').textContent = `${error.message} No se abrió WhatsApp; revisa las imágenes e inténtalo de nuevo.`;
  } finally {
    preparingOrder = false;
    submitButton.disabled = false;
    dismissButtons.forEach(button => { button.disabled = false; });
  }
}

function renderAdminCategories() {
  const ordered = [...categories].sort((a, b) => a.order - b.order);
  const list = $('#categoryList');
  list.innerHTML = ordered.map(category => `
    <div class="admin-list-item">
      <div class="category-admin-identity">
        ${category.image
          ? `<img class="category-admin-image" data-category-admin-image="${escapeHtml(category.id)}" alt="">`
          : '<span class="category-image-placeholder" aria-hidden="true">C</span>'}
        <div>
          <h4>${escapeHtml(category.name)}</h4>
          <p>Orden ${category.order} · ${products.filter(product => product.categoria === category.id).length} productos</p>
          <span class="status-pill${category.active ? '' : ' inactive'}">${category.active ? 'Activa' : 'Inactiva'}</span>
        </div>
      </div>
      <div class="admin-item-actions">
        <button class="admin-action" type="button" data-edit-category="${escapeHtml(category.id)}">Editar</button>
        <button class="admin-action" type="button" data-toggle-category="${escapeHtml(category.id)}">${category.active ? 'Desactivar' : 'Activar'}</button>
        <button class="admin-action admin-action-danger" type="button" data-delete-category="${escapeHtml(category.id)}">Eliminar</button>
      </div>
    </div>
  `).join('');
  $$('.category-admin-image', list).forEach(image => {
    const category = categories.find(item => item.id === image.dataset.categoryAdminImage);
    if (category) applyImage(image, { id: `category-${category.id}`, img: category.image, fallbackImg: '', nombre: category.name });
  });
}

function renderProductCategories(selected = '') {
  const select = $('#productCategory');
  select.innerHTML = categories.map(category => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`).join('');
  if (selected && categories.some(category => category.id === selected)) select.value = selected;
}

function renderAdminProducts() {
  renderProductCategories($('#productCategory').value);
  const list = $('#productList');
  list.innerHTML = products.map(product => `
    <div class="admin-list-item">
      <div class="admin-product-identity">
        <img class="admin-product-image" alt="">
        <div>
          <h4>${escapeHtml(product.nombre)}</h4>
          <p>${escapeHtml(categoryName(product.categoria))} · ${escapeHtml(formatPrice(product.precio))}</p>
          <span class="status-pill${product.activo ? '' : ' inactive'}">${product.activo ? 'Activo' : 'Inactivo'}</span>
        </div>
      </div>
      <div class="admin-item-actions">
        <button class="admin-action" type="button" data-edit-product="${product.id}">Editar</button>
        <button class="admin-action" type="button" data-toggle-product="${product.id}">${product.activo ? 'Desactivar' : 'Activar'}</button>
        <button class="admin-action admin-action-danger" type="button" data-delete-product="${product.id}">Eliminar</button>
      </div>
    </div>
  `).join('');
  $$('.admin-product-image', list).forEach((image, index) => applyImage(image, products[index]));
}

function selectAdminTab(tab) {
  $$('.admin-tab').forEach(button => {
    const active = button.dataset.adminTab === tab;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  $$('[data-admin-panel]').forEach(panel => {
    panel.hidden = panel.dataset.adminPanel !== tab;
  });
}

function openAdmin() {
  $('#adminLogin').hidden = false;
  $('#adminLoginForm').reset();
  $('#adminLoginMessage').textContent = '';
  setBodyLock();
  $('#adminUsername').focus();
}

function showAdminPanel() {
  if (!adminAuthenticated) return;
  $('#adminPanel').hidden = false;
  renderAdminCategories();
  renderProductCategories();
  renderAdminProducts();
  resetCategoryForm();
  selectAdminTab('categories');
  populateBusinessSettings();
  setBodyLock();
  $('#adminClose').focus();
}

function closeAdmin() {
  $('#adminPanel').hidden = true;
  $('#adminLogin').hidden = true;
  $('#categoryDeleteModal').hidden = true;
  adminAuthenticated = false;
  resetProductForm();
  resetCategoryForm();
  setBodyLock();
}

function closeAdminLogin() {
  $('#adminLogin').hidden = true;
  $('#adminLoginForm').reset();
  setBodyLock();
}

function authenticateAdmin(event) {
  event.preventDefault();
  const username = $('#adminUsername').value.trim();
  const password = $('#adminPassword').value;
  if (username !== adminCredentials.username || password !== adminCredentials.password) {
    $('#adminLoginMessage').textContent = 'Usuario o contraseña incorrectos.';
    return;
  }
  adminAuthenticated = true;
  $('#adminLogin').hidden = true;
  $('#adminLoginForm').reset();
  showAdminPanel();
}

function resetProductForm() {
  $('#productForm').reset();
  $('#editingProductId').value = '';
  editingProductId = null;
  $('#productFormTitle').textContent = 'Añadir producto';
  $('#productSubmit').textContent = 'Guardar producto';
  $('#productCancel').hidden = true;
  $('#photoHelp').textContent = 'Selecciona una fotografía al crear un producto. Los cambios se guardan en este navegador.';
  renderProductCategories();
}

function resetCategoryForm() {
  const form = $('#categoryForm');
  if (!form) return;
  form.reset();
  $('#editingCategoryId').value = '';
  editingCategoryId = null;
  $('#categorySubmit').textContent = 'Añadir categoría';
  $('#categoryCancel').hidden = true;
  $('#categoryPhotoHelp').textContent = 'Opcional. La imagen se guarda localmente en este navegador.';
  $('#categoryOrderInput').value = String(Math.max(0, ...categories.map(category => category.order)) + 1);
}

function editProduct(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;
  editingProductId = product.id;
  $('#editingProductId').value = String(product.id);
  $('#productName').value = product.nombre;
  $('#productDescription').value = product.descripcion;
  $('#productPrice').value = hasPrice(product) ? String(product.precio) : '';
  renderProductCategories(product.categoria);
  $('#productFormTitle').textContent = `Editar: ${product.nombre}`;
  $('#productSubmit').textContent = 'Guardar cambios';
  $('#productCancel').hidden = false;
  $('#photoHelp').textContent = 'Selecciona una imagen nueva solo si deseas reemplazar la fotografía actual.';
  $('#productName').focus();
}

async function saveCategory(event) {
  event.preventDefault();
  const name = $('#categoryNameInput').value.trim();
  const order = Number($('#categoryOrderInput').value);
  const photo = $('#categoryPhoto').files[0];
  if (!name || !Number.isInteger(order) || order < 1) {
    notify('Ingresa un nombre y un orden válido para la categoría.');
    return;
  }
  if (categories.some(category => category.id !== editingCategoryId && category.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    notify('Ya existe una categoría con ese nombre.');
    return;
  }
  const existing = categories.find(category => category.id === editingCategoryId);
  const id = existing ? existing.id : `categoria-${Date.now()}`;
  const category = {
    ...(existing || { id, image: '' }),
    name,
    order,
    active: $('#categoryActive').checked
  };
  if (photo) {
    try {
      await saveProductImage(`category-${id}`, photo);
      category.image = `idb:category-${id}`;
      const oldUrl = imageUrls.get(`category-${id}`);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      imageUrls.delete(`category-${id}`);
    } catch (error) {
      console.error('No se pudo guardar la fotografía de la categoría.', error);
      notify('No se pudo guardar la fotografía de categoría. Revisa el almacenamiento del navegador.');
      return;
    }
  }
  if (existing) categories = categories.map(item => item.id === id ? category : item);
  else categories.push(category);
  if (!persistCatalog()) return;
  resetCategoryForm();
  renderAdminCategories();
  renderMenu();
  renderAdminProducts();
  notify(existing ? 'Categoría actualizada.' : 'Categoría añadida.');
}

function editCategory(categoryId) {
  const category = categories.find(item => item.id === categoryId);
  if (!category) return;
  editingCategoryId = category.id;
  $('#editingCategoryId').value = category.id;
  $('#categoryNameInput').value = category.name;
  $('#categoryOrderInput').value = String(category.order);
  $('#categoryActive').checked = category.active;
  $('#categoryPhotoHelp').textContent = category.image
    ? 'Selecciona otra imagen solo si deseas reemplazar la actual.'
    : 'Aún no hay imagen. Puedes agregarla ahora o después.';
  $('#categorySubmit').textContent = 'Guardar cambios';
  $('#categoryCancel').hidden = false;
  $('#categoryNameInput').focus();
}

function toggleCategory(categoryId) {
  const category = categories.find(item => item.id === categoryId);
  if (!category) return;
  category.active = !category.active;
  if (!category.active && activeCategory === categoryId) activeCategory = 'all';
  if (!persistCatalog()) return;
  renderAdminCategories();
  renderMenu();
  renderAdminProducts();
  notify(category.active ? 'Categoría activada.' : 'Categoría desactivada.');
}

function openCategoryDelete(categoryId) {
  const category = categories.find(item => item.id === categoryId);
  if (!category) return;
  if (categories.length <= 1) {
    notify('Debe quedar al menos una categoría.');
    return;
  }
  deletingCategoryId = categoryId;
  const assigned = products.filter(product => product.categoria === categoryId);
  $('#categoryDeleteWarning').textContent = assigned.length
    ? `“${category.name}” contiene ${assigned.length} producto(s). Selecciona dónde reasignarlos antes de eliminarla.`
    : `Se eliminará la categoría “${category.name}”. No tiene productos asociados.`;
  $('#categoryDeleteProducts').innerHTML = assigned.map(product => `<li>${escapeHtml(product.nombre)}</li>`).join('');
  const alternatives = categories.filter(item => item.id !== categoryId).sort((a, b) => a.order - b.order);
  $('#categoryReplacement').innerHTML = alternatives.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join('');
  $('#categoryReplacement').required = assigned.length > 0;
  $('#categoryReplacementField').hidden = assigned.length === 0;
  $('#categoryDeleteForm').querySelector('[type="submit"]').textContent = assigned.length ? 'Reasignar y eliminar' : 'Eliminar categoría';
  $('#categoryDeleteModal').hidden = false;
  setBodyLock();
  $('#categoryDeleteCancel').focus();
}

function closeCategoryDelete() {
  $('#categoryDeleteModal').hidden = true;
  deletingCategoryId = null;
  setBodyLock();
}

async function deleteCategory(event) {
  event.preventDefault();
  const category = categories.find(item => item.id === deletingCategoryId);
  if (!category) return closeCategoryDelete();
  const assigned = products.filter(product => product.categoria === category.id);
  const replacementId = $('#categoryReplacement').value;
  const replacement = categories.find(item => item.id === replacementId && item.id !== category.id);
  if (assigned.length && !replacement) {
    notify('Selecciona una categoría de destino para los productos.');
    return;
  }
  if (replacement) {
    products.forEach(product => {
      if (product.categoria === category.id) product.categoria = replacement.id;
    });
  }
  categories = categories.filter(item => item.id !== category.id);
  if (activeCategory === category.id) activeCategory = 'all';
  if (!persistCatalog()) return;
  closeCategoryDelete();
  if (category.image.startsWith('idb:')) {
    const imageKey = `category-${category.id}`;
    try {
      await deleteProductImage(imageKey);
      const oldUrl = imageUrls.get(imageKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      imageUrls.delete(imageKey);
    } catch (error) {
      console.error('No se pudo limpiar la imagen de la categoría eliminada.', error);
      notify('Categoría eliminada, pero su imagen local no pudo borrarse.');
    }
  }
  renderAdminCategories();
  renderMenu();
  renderAdminProducts();
  notify(assigned.length ? 'Productos reasignados y categoría eliminada.' : 'Categoría eliminada.');
}

function populateBusinessSettings() {
  $('#businessName').value = settings.businessName;
  $('#businessPhone').value = settings.contactPhone || '';
  $('#businessWhatsapp').value = settings.whatsappNumber;
  $('#businessAddress').value = settings.address || '';
  $('#businessWelcome').value = settings.welcomeText || DEFAULT_SETTINGS.welcomeText;
  $('#businessConfirmation').value = settings.confirmationMessage || DEFAULT_SETTINGS.confirmationMessage;
  $('#businessLogo').value = '';
  $('#newAdminUsername').value = '';
  $('#newAdminPassword').value = '';
}

async function saveBusinessSettings(event) {
  event.preventDefault();
  const businessName = $('#businessName').value.trim();
  const whatsappNumber = $('#businessWhatsapp').value.trim().replace(/\D/g, '');
  const welcomeText = $('#businessWelcome').value.trim();
  const confirmationMessage = $('#businessConfirmation').value.trim();
  if (!businessName || !welcomeText || !confirmationMessage || whatsappNumber.length < 8 || whatsappNumber.length > 15) {
    notify('Completa el nombre, los mensajes y un WhatsApp válido con prefijo internacional.');
    return;
  }
  const photo = $('#businessLogo').files[0];
  const nextSettings = {
    ...settings,
    businessName,
    contactPhone: $('#businessPhone').value.trim(),
    whatsappNumber,
    address: $('#businessAddress').value.trim(),
    welcomeText,
    confirmationMessage
  };
  if (photo) {
    try {
      await saveProductImage('business-logo', photo);
      nextSettings.logo = 'idb:business-logo';
      const oldUrl = imageUrls.get('business-logo');
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      imageUrls.delete('business-logo');
    } catch (error) {
      console.error('No se pudo guardar el logo del negocio.', error);
      notify('No se pudo guardar el logo. Revisa el almacenamiento del navegador.');
      return;
    }
  }
  Object.assign(settings, nextSettings);
  if (!persistCatalog()) return;
  updateBusinessAppearance();
  notify('Configuración del negocio guardada.');
}

function saveAdminCredentials(event) {
  event.preventDefault();
  const username = $('#newAdminUsername').value.trim();
  const password = $('#newAdminPassword').value;
  if (!username && !password) {
    notify('Escribe un nuevo usuario o contraseña para realizar el cambio.');
    return;
  }
  if (password && password.length < 4) {
    notify('La contraseña debe tener al menos 4 caracteres.');
    return;
  }
  adminCredentials = {
    username: username || adminCredentials.username,
    password: password || adminCredentials.password
  };
  if (!persistCatalog()) return;
  $('#adminCredentialsForm').reset();
  notify('Credenciales actualizadas para este navegador.');
}

async function saveProduct(event) {
  event.preventDefault();
  const name = $('#productName').value.trim();
  const description = $('#productDescription').value.trim();
  const category = $('#productCategory').value;
  const rawPrice = $('#productPrice').value.trim();
  const price = rawPrice === '' ? null : Number(rawPrice);
  const photo = $('#productPhoto').files[0];
  if (!name || !description || !category || rawPrice === '' || !Number.isInteger(price) || price <= 0) {
    notify('Revisa el nombre, la categoría, la descripción y asigna un precio mayor que cero.');
    return;
  }
  const existing = products.find(product => product.id === editingProductId);
  if (!existing && !photo) {
    notify('Selecciona una fotografía para el nuevo producto.');
    return;
  }
  const id = existing ? existing.id : Math.max(0, ...products.map(product => product.id)) + 1;
  const product = existing || { id, precio: null, activo: true, img: '', fallbackImg: '' };
  const oldImage = product.img;
  try {
    if (photo) {
      await saveProductImage(id, photo);
      const oldUrl = imageUrls.get(id);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      imageUrls.delete(id);
      product.fallbackImg = oldImage.startsWith('idb:') ? product.fallbackImg : oldImage;
      product.img = `idb:${id}`;
    }
  } catch (error) {
    console.error('No se pudo guardar la fotografía del producto.', error);
    notify('No se pudo guardar la fotografía. Inténtalo con otra imagen.');
    return;
  }
  product.nombre = name;
  product.descripcion = description;
  product.categoria = category;
  product.precio = price;
  if (existing) products = products.map(item => item.id === id ? product : item);
  else products.push(product);
  if (!persistCatalog()) return;
  resetProductForm();
  renderAdminCategories();
  renderAdminProducts();
  renderMenu();
  renderCart();
  notify(existing ? 'Producto actualizado.' : 'Producto añadido.');
}

function toggleProduct(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;
  product.activo = !product.activo;
  if (!persistCatalog()) return;
  renderAdminProducts();
  renderMenu();
  notify(product.activo ? 'Producto activado.' : 'Producto desactivado.');
}

async function deleteProduct(productId) {
  const product = products.find(item => item.id === productId);
  if (!product || !window.confirm(`¿Eliminar "${product.nombre}"?`)) return;
  products = products.filter(item => item.id !== productId);
  cart = cart.filter(item => item.productId !== productId);
  const oldUrl = imageUrls.get(productId);
  if (oldUrl) URL.revokeObjectURL(oldUrl);
  imageUrls.delete(productId);
  if (!persistCatalog()) return;
  if (product.img.startsWith('idb:')) {
    try {
      await deleteProductImage(productId);
    } catch (error) {
      console.error('No se pudo limpiar la fotografía del producto eliminado.', error);
      notify('Producto eliminado, pero su fotografía local no pudo borrarse.');
    }
  }
  renderAdminProducts();
  renderMenu();
  renderCart();
  notify('Producto eliminado.');
}

function handleAdminListClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.editCategory) editCategory(button.dataset.editCategory);
  else if (button.dataset.toggleCategory) toggleCategory(button.dataset.toggleCategory);
  else if (button.dataset.deleteCategory) openCategoryDelete(button.dataset.deleteCategory);
  else if (button.dataset.editProduct) editProduct(Number(button.dataset.editProduct));
  else if (button.dataset.toggleProduct) toggleProduct(Number(button.dataset.toggleProduct));
  else if (button.dataset.deleteProduct) deleteProduct(Number(button.dataset.deleteProduct));
}

function init() {
  $('#categoryFilters').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    activeCategory = button.dataset.filter;
    renderMenu();
  });
  $('#productsGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (button) addToCart(Number(button.dataset.add));
  });
  $('#cartItems').addEventListener('click', event => {
    const quantity = event.target.closest('[data-quantity]');
    if (quantity) changeQuantity(Number(quantity.dataset.id), Number(quantity.dataset.quantity));
    const remove = event.target.closest('[data-remove]');
    if (remove) removeFromCart(Number(remove.dataset.remove));
  });
  $('#openCartBtn').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  $('#cartBackdrop').addEventListener('click', closeCart);
  $('#checkoutBtn').addEventListener('click', openOrderForm);
  $('#modalClose').addEventListener('click', closeOrderForm);
  $('#cancelOrderBtn').addEventListener('click', closeOrderForm);
  $('#orderForm').addEventListener('submit', submitOrder);
  $('#backToOrderDetails').addEventListener('click', resetOrderShareStep);
  $('#shareOrderFilesBtn').addEventListener('click', shareOrderFiles);
  $('#openWhatsappTextBtn').addEventListener('click', showTextOnlyWhatsAppFallback);
  $('#clearCartAfterOrderBtn').addEventListener('click', markOrderSentAndClearCart);
  $('#openAdminBtn').addEventListener('click', openAdmin);
  $('#adminLoginForm').addEventListener('submit', authenticateAdmin);
  $('#adminLoginClose').addEventListener('click', closeAdminLogin);
  $('#adminLoginCancel').addEventListener('click', closeAdminLogin);
  $('#adminLogout').addEventListener('click', closeAdmin);
  $('#adminLogin').addEventListener('click', event => {
    if (event.target === $('#adminLogin')) closeAdminLogin();
  });
  $('#mobileNavToggle').addEventListener('click', event => {
    const expanded = event.currentTarget.getAttribute('aria-expanded') === 'true';
    event.currentTarget.setAttribute('aria-expanded', String(!expanded));
    $('#mainNav').classList.toggle('is-open', !expanded);
  });
  $('#mainNav').addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    $('#mainNav').classList.remove('is-open');
    $('#mobileNavToggle').setAttribute('aria-expanded', 'false');
  });
  $('#adminClose').addEventListener('click', closeAdmin);
  $('#adminPanel').addEventListener('click', event => {
    if (event.target === $('#adminPanel')) closeAdmin();
  });
  $('#categoryForm').addEventListener('submit', saveCategory);
  $('#categoryCancel').addEventListener('click', resetCategoryForm);
  $('#categoryList').addEventListener('click', handleAdminListClick);
  $('#categoryDeleteForm').addEventListener('submit', deleteCategory);
  $('#categoryDeleteClose').addEventListener('click', closeCategoryDelete);
  $('#categoryDeleteCancel').addEventListener('click', closeCategoryDelete);
  $('#categoryDeleteModal').addEventListener('click', event => {
    if (event.target === $('#categoryDeleteModal')) closeCategoryDelete();
  });
  $('#productList').addEventListener('click', handleAdminListClick);
  $('#productForm').addEventListener('submit', saveProduct);
  $('#productCancel').addEventListener('click', resetProductForm);
  $('#businessSettingsForm').addEventListener('submit', saveBusinessSettings);
  $('#adminCredentialsForm').addEventListener('submit', saveAdminCredentials);
  $$('.admin-tab').forEach(button => button.addEventListener('click', () => selectAdminTab(button.dataset.adminTab)));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!$('#categoryDeleteModal').hidden) closeCategoryDelete();
    else if (!$('#adminPanel').hidden) closeAdmin();
    else if (!$('#adminLogin').hidden) closeAdminLogin();
    else if (!$('#orderModal').hidden) closeOrderForm();
    else if (!$('#cartSidebar').hidden) closeCart();
  });
  renderMenu();
  renderCart();
  updateBusinessAppearance();
  persistCatalog();
}

document.addEventListener('DOMContentLoaded', init);
