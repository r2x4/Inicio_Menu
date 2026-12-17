// ==================== RAFAELI - APP.JS (VERSIÓN LIMPIA) ====================

/* ===== PRODUCTOS RAPIDELI - DATA ===== */
// Todos los productos organizados por categoría (30 productos totales)
// Formato: id, nombre, precio, categoria, img, descripcion
const productsData = [
  /* ===== PIZZAS (6) ===== */
  { id: 1, nombre: "Pizza Hawaiana", precio: 0, categoria: "pizzas", img: "img/pizza-hawaiana.jpg", descripcion: "Salsa de tomate, mozzarella, jamón y piña" },
  { id: 2, nombre: "Pizza Pepperoni", precio: 0, categoria: "pizzas", img: "img/pepperoni.jpg", descripcion: "Salsa de tomate, mozzarella y pepperoni" },
  { id: 3, nombre: "Pizza Jamón y Queso", precio: 0, categoria: "pizzas", img: "img/jamon-y-queso.jpg", descripcion: "Salsa de tomate, mozzarella y jamón" },
  { id: 4, nombre: "Pizza Pollo con Champiñones", precio: 0, categoria: "pizzas", img: "img/pollo-con-champinones.jpg", descripcion: "Salsa de tomate, mozzarella, pollo y champiñones" },
  { id: 5, nombre: "Pizza Mexicana", precio: 0, categoria: "pizzas", img: "img/pizza-mexicana.jpg", descripcion: "Salsa de tomate, mozzarella, picante y verduras" },
  { id: 6, nombre: "Pizza Vegetariana", precio: 0, categoria: "pizzas", img: "img/vegetariana.jpg", descripcion: "Salsa de tomate, mozzarella y verduras asadas" },

  /* ===== HAMBURGUESAS (7) ===== */
  { id: 7, nombre: "Hamburguesa Clásica", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-clasica.jpg", descripcion: "Carne, lechuga, tomate y cebolla" },
  { id: 8, nombre: "Hamburguesa Especial", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-especial.jpg", descripcion: "Carne especial con salsa secreta" },
  { id: 9, nombre: "Hamburguesa de Pollo", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-pollo.jpg", descripcion: "Pollo a la parrilla con vegetales" },
  { id: 10, nombre: "Hamburguesa Doble Carne", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-clasica.jpg", descripcion: "Porción doble de carne con queso" },
  { id: 11, nombre: "Hamburguesa BBQ", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-clasica.jpg", descripcion: "Carne a la BBQ con cebolla caramelizada" },
  { id: 12, nombre: "Hamburguesa Ranchera", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-clasica.jpg", descripcion: "Picante con jalapeños y salsa ranchera" },
  { id: 13, nombre: "Hamburguesa Simple", precio: 0, categoria: "hamburguesas", img: "img/hamburguesa-clasica.jpg", descripcion: "Hamburguesa con carne y vegetales" },

  /* ===== LASAÑA (3) ===== */
  { id: 14, nombre: "Lasaña de Carne", precio: 0, categoria: "lasaña", img: "img/lasana.jpg", descripcion: "Capas de pasta con carne molida y salsa blanca" },
  { id: 15, nombre: "Lasaña de Pollo", precio: 0, categoria: "lasaña", img: "img/lasana.jpg", descripcion: "Capas de pasta con pollo y vegetales" },
  { id: 16, nombre: "Lasaña Mixta", precio: 0, categoria: "lasaña", img: "img/lasana.jpg", descripcion: "Capas de pasta con carne y pollo" },

  /* ===== SALCHIPAPAS (4) ===== */
  { id: 17, nombre: "Salchipapa Tradicional", precio: 0, categoria: "salchipapas", img: "img/salchipapa.jpg", descripcion: "Salchichas y papas con ketchup y mostaza" },
  { id: 18, nombre: "Salchipapa Especial", precio: 0, categoria: "salchipapas", img: "img/salchipapa-especial.jpg", descripcion: "Salchichas y papas con salsas gourmet" },
  { id: 19, nombre: "Salchipapa Mixta", precio: 0, categoria: "salchipapas", img: "img/salchipapa-mixta.jpg", descripcion: "Salchichas y papas con pollo y extras" },
  { id: 20, nombre: "Salchipapa con Pollo y Tocineta", precio: 0, categoria: "salchipapas", img: "img/salchipapa-con-pollo-y-tocineta.jpg", descripcion: "Salchichas, pollo crujiente y tocino" },

  /* ===== BEBIDAS (4) ===== */
  { id: 21, nombre: "Gaseosas", precio: 0, categoria: "bebidas", img: "img/gaseosas.jpg", descripcion: "Refrescos de cola y limonada" },
  { id: 22, nombre: "Agua", precio: 0, categoria: "bebidas", img: "img/agua.jpg", descripcion: "Agua mineral sin gas" },
  { id: 23, nombre: "Té Frío", precio: 0, categoria: "bebidas", img: "img/te-frío.jpg", descripcion: "Té negro o verde con limón" },
  { id: 24, nombre: "Otros", precio: 0, categoria: "bebidas", img: "img/otras-bebidas-comerciales.jpg", descripcion: "Cerveza, refrescos y bebidas variadas" },

  /* ===== JUGOS NATURALES (6) ===== */
  { id: 25, nombre: "Jugo de Mora", precio: 0, categoria: "jugos naturales", img: "img/jugo-mora.jpg", descripcion: "Extracto natural de mora con azúcar" },
  { id: 26, nombre: "Jugo de Mango", precio: 0, categoria: "jugos naturales", img: "img/jugo-mango.jpg", descripcion: "Extracto natural de mango con azúcar" },
  { id: 27, nombre: "Jugo de Maracuyá", precio: 0, categoria: "jugos naturales", img: "img/jugo-maracuyá.jpg", descripcion: "Extracto natural de maracuyá con azúcar" },
  { id: 28, nombre: "Jugo de Fresa", precio: 0, categoria: "jugos naturales", img: "img/jugo-fresa.jpg", descripcion: "Extracto natural de fresa con azúcar" },
  { id: 29, nombre: "Jugo de Lulo", precio: 0, categoria: "jugos naturales", img: "img/jugo-lulo.jpg", descripcion: "Extracto natural de lulo con azúcar" },
  { id: 30, nombre: "Jugo de Guanábana", precio: 0, categoria: "jugos naturales", img: "img/jugo-mora.jpg", descripcion: "Extracto natural de guanábana con azúcar" }
];

/* ===== ESTADO DEL CARRITO ===== */
let cart = JSON.parse(localStorage.getItem('rapideliCart')) || [];
let lastToastMessage = '';

/* ===== FUNCIONES AUXILIARES DEL DOM ===== */
function $$(selector, parent = document) {
  return parent.querySelector(selector);
}

function $$all(selector, parent = document) {
  return parent.querySelectorAll(selector);
}

/* ===== RENDER PRODUCTOS ===== */
function renderProducts(filter = 'todo') {
  const productsGrid = $$('.products-grid');
  if (!productsGrid) return;

  let filteredProducts;

  if (filter === 'todo') {
    filteredProducts = productsData;
  } else {
    filteredProducts = productsData.filter(p => p.categoria === filter);
  }

  productsGrid.innerHTML = filteredProducts.map(product => `
    <div class="product-card" data-id="${product.id}" data-category="${product.categoria}">
      <img class="product-image" src="${product.img}" alt="${product.nombre}">
      <div class="product-info">
        <span class="product-category">${product.categoria}</span>
        <h3 class="product-name">${product.nombre}</h3>
        <p class="product-description">${product.descripcion}</p>
        <p class="product-price">$${product.precio.toLocaleString() || 'P. Consultar'}</p>
        <button class="btn btn-primary btn-small agregar-carrito" data-id="${product.id}">
          <span>Agregar</span>
        </button>
      </div>
    </div>
  `).join('');

  // Agregar event listeners a los botones agregar
  $$all('.agregar-carrito').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(btn.dataset.id);
      addToCart(productId);
    });
  });
}

/* ===== AGREGAR AL CARRITO ===== */
function addToCart(productId) {
  const product = productsData.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.cantidad++;
  } else {
    cart.push({ ...product, cantidad: 1 });
  }

  saveCart();
  updateCartUI();
  showToast(`${product.nombre} agregado al carrito`);
}

/* ===== GUARDAR CARRITO ===== */
function saveCart() {
  localStorage.setItem('rapideliCart', JSON.stringify(cart));
}

/* ===== ACTUALIZAR CARRITO UI ===== */
function updateCartUI() {
  // Actualizar badge del carrito en header
  const cartBadge = $$('.cart-badge');
  if (cartBadge) {
    const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
    cartBadge.textContent = totalItems;
  }

  // Actualizar carrito lateral
  const cartSidebar = $$('.cart-sidebar');
  const cartItems = $$('#cart-items');
  const cartTotal = $$('#cart-total');

  if (!cartItems || !cartTotal) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <p>No hay productos en el carrito</p>
      </div>
    `;
    if (cartTotal) cartTotal.textContent = '$0';
    $$('.cart-checkout').disabled = true;
    return;
  }

  $$('.cart-checkout').disabled = false;

  cartItems.innerHTML = cart.map(item => {
    const product = productsData.find(p => p.id === item.id);
    const subtotal = (item.precio * item.cantidad).toLocaleString() || 'P. Consultar';
    return `
      <div class="cart-item">
        <img class="cart-item-image" src="${product?.img || item.img}" alt="${item.nombre}">
        <div class="cart-item-details">
          <span class="cart-item-name">${item.nombre}</span>
          <span class="cart-item-price">$${item.precio ? item.precio.toLocaleString() : 'P. Consultar'} cada una</span>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn" data-id="${item.id}" aria-label="Disminuir cantidad">-</button>
          <input class="quantity-input" type="number" value="${item.cantidad}" min="1" data-id="${item.id}" readonly>
          <button class="quantity-btn" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
          <button class="cart-item-remove" data-id="${item.id}" aria-label="Eliminar producto">×</button>
        </div>
      </div>
    `;
  }).join('');

  // Actualizar total
  const total = cart.reduce((sum, item) => sum + (item.precio * item.cantidad || 0), 0);
  if (cartTotal) cartTotal.textContent = `$${total.toLocaleString()}`;

  // Agregar event listeners para quantity buttons y remove
  $$all('.quantity-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const itemId = parseInt(btn.dataset.id);
      if (btn.textContent === '-') {
        decreaseQuantity(itemId);
      } else {
        increaseQuantity(itemId);
      }
    });
  });

  $$all('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      removeFromCart(parseInt(btn.dataset.id));
    });
  });

  $$all('.quantity-input').forEach(input => {
    input.addEventListener('change', (e) => {
      let cantidad = parseInt(e.target.value);
      if (isNaN(cantidad) || cantidad < 1) cantidad = 1;
      if (cantidad > 10) cantidad = 10;
      updateQuantity(parseInt(input.dataset.id), cantidad);
    });
  });
}

/* ===== AUMENTAR CANTIDAD ===== */
function increaseQuantity(itemId) {
  const item = cart.find(i => i.id === itemId);
  if (item) {
    item.cantidad++;
    saveCart();
    updateCartUI();
  }
}

/* ===== DISMINUIR CANTIDAD ===== */
function decreaseQuantity(itemId) {
  const item = cart.find(i => i.id === itemId);
  if (item) {
    item.cantidad--;
    if (item.cantidad <= 0) {
      removeFromCart(itemId);
    } else {
      saveCart();
      updateCartUI();
    }
  }
}

/* ===== ACTUALIZAR CANTIDAD ===== */
function updateQuantity(itemId, cantidad) {
  const item = cart.find(i => i.id === itemId);
  if (item) {
    item.cantidad = cantidad;
    saveCart();
    updateCartUI();
  }
}

/* ===== ELIMINAR DEL CARRITO ===== */
function removeFromCart(itemId) {
  cart = cart.filter(item => item.id !== itemId);
  saveCart();
  updateCartUI();
  showToast('Producto eliminado del carrito');
}

/* ===== MOSTRAR CARRITO ===== */
function toggleCart() {
  const cartSidebar = $$('.cart-sidebar');
  if (cartSidebar) {
    cartSidebar.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('active') ? 'hidden' : '';
  }
}

/* ===== SHOW TOAST ===== */
function showToast(message) {
  if (message === lastToastMessage) return;
  lastToastMessage = message;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${message}</span>`;
  toast.style.cssText = `
    position: fixed;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--primary-color);
    color: white;
    padding: 12px 24px;
    border-radius: 25px;
    z-index: 2000;
    font-size: 14px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    gap: 10px;
  `;
  
  const icon = document.createElement('span');
  icon.innerHTML = '✅';
  icon.style.fontSize = '16px';
  toast.insertBefore(icon, toast.firstChild);

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ===== CONFIGURACIÓN DE CATEGORÍAS ===== */
function setupCategoryFilter() {
  const categoryBtns = $$all('.category-btn');
  const productCards = $$all('.product-card');

  if (!categoryBtns.length || !productCards.length) return;

  categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Actualizar clase active
      categoryBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.category;

      // Filtrar productos
      productCards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'todo' || cardCategory === category) {
          card.style.display = 'block';
          // Forzar reflow para que la transición funcione
          void card.offsetWidth;
          card.style.opacity = '1';
          card.style.transition = 'opacity 0.3s ease';
        } else {
          card.style.opacity = '0';
          // Usar setTimeout para animar el ocultamiento
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* ===== INICIALIZACIÓN ===== */
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
  setupCategoryFilter();
});