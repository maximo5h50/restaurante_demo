/* ============================================================
   script.js — La Brasa Dorada
   Funcionalidades interactivas del restaurante
   ============================================================ */

/* ============================================================
   1. HEADER SCROLL
   Agrega la clase "scrolled" al header cuando el usuario
   baja más de 80px para darle fondo oscuro sólido
============================================================ */
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}, { passive: true });   // "passive" mejora el rendimiento del scroll


/* ============================================================
   2. MENÚ HAMBURGUESA (Móvil)
   Abre y cierra el menú de navegación en pantallas pequeñas
============================================================ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  // Alternar clases de apertura
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');

  // Bloquear scroll del body cuando el menú está abierto
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

// Cerrar el menú al hacer clic en cualquier link
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});


/* ============================================================
   3. NAVEGACIÓN ACTIVA AL HACER SCROLL
   Resalta el link de navegación correspondiente a la sección
   que el usuario está viendo en ese momento
============================================================ */
const sections  = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-link');

function updateActiveNav() {
  const scrollY = window.scrollY + 120;   // +120px de margen para el header fijo

  sections.forEach(section => {
    const sectionTop    = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionId     = section.getAttribute('id');

    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      navItems.forEach(link => {
        link.classList.remove('active');
        // Activar el link cuyo href coincide con el id de la sección
        if (link.getAttribute('href') === `#${sectionId}`) {
          link.classList.add('active');
        }
      });
    }
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });


/* ============================================================
   4. ANIMACIONES DE SCROLL (Reveal)
   Los elementos con clase .reveal aparecen suavemente
   cuando entran en el viewport del usuario
============================================================ */
const revealElements = document.querySelectorAll('.reveal');

// Intersection Observer: dispara cuando el elemento es visible
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Retraso escalonado para elementos del mismo grupo
        const delay = (index % 4) * 100;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        // Dejar de observar una vez visible (por rendimiento)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,      // Se activa cuando el 12% del elemento es visible
    rootMargin: '0px 0px -40px 0px'
  }
);

// Observar todos los elementos con clase .reveal
revealElements.forEach(el => revealObserver.observe(el));


/* ============================================================
   5. ANIMACIÓN DE CONTADORES (Estadísticas)
   Hace que los números en .stat-number aumenten
   progresivamente al llegar a la vista
============================================================ */
const statNumbers = document.querySelectorAll('.stat-number');

function animateCounter(el) {
  const target   = parseFloat(el.getAttribute('data-target'));
  const isFloat  = target % 1 !== 0;        // ¿Es número decimal?
  const duration = 1800;                     // Duración total en ms
  const steps    = 60;
  const increment = target / steps;
  let current    = 0;
  let step       = 0;

  const timer = setInterval(() => {
    step++;
    current = increment * step;

    if (step >= steps) {
      current = target;
      clearInterval(timer);
    }

    // Mostrar con 1 decimal si es flotante (ej: 4.9 estrellas)
    el.textContent = isFloat
      ? current.toFixed(1)
      : Math.floor(current).toLocaleString('es-CO');

  }, duration / steps);
}

// Observer para disparar los contadores cuando son visibles
const statsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.stat-number').forEach(animateCounter);
        statsObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.3 }
);

const statsRow = document.querySelector('.stats-row');
if (statsRow) statsObserver.observe(statsRow);


/* ============================================================
   6. FILTROS DEL MENÚ
   Filtra las tarjetas del menú por categoría al hacer clic
   en los botones de filtro
============================================================ */
const filterBtns = document.querySelectorAll('.filter-btn');
const menuCards  = document.querySelectorAll('.menu-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Actualizar el botón activo
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');

    menuCards.forEach(card => {
      const category = card.getAttribute('data-category');

      if (filter === 'all' || category === filter) {
        // Mostrar la tarjeta con animación
        card.classList.remove('hidden');
        card.style.animation = 'none';
        // Forzar reflow para reiniciar la animación
        void card.offsetWidth;
        card.style.animation = '';
      } else {
        // Ocultar la tarjeta
        card.classList.add('hidden');
      }
    });
  });
});


/* ============================================================
   7. CARRITO DE COMPRAS
   Manejo completo del carrito: agregar, quitar, actualizar
============================================================ */

// Estado del carrito — array de objetos { id, name, price, img, qty }
let cart = JSON.parse(localStorage.getItem('restaurant_cart') || '[]');

// Referencias a elementos del DOM
const cartBtn     = document.getElementById('cartBtn');
const cartCount   = document.getElementById('cartCount');
const cartPanel   = document.getElementById('cartPanel');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose   = document.getElementById('cartClose');
const cartItems   = document.getElementById('cartItems');
const cartEmpty   = document.getElementById('cartEmpty');
const cartFooter  = document.getElementById('cartFooter');
const cartTotal   = document.getElementById('cartTotal');
const clearCartBtn= document.getElementById('clearCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');

/* — Abrir / cerrar el panel del carrito — */
function openCart() {
  cartPanel.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Cerrar con tecla Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeCart();
});


/* — Guardar carrito en localStorage — */
function saveCart() {
  localStorage.setItem('restaurant_cart', JSON.stringify(cart));
}


/* — Calcular total del carrito — */
function calcTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}


/* — Formatear precio en pesos colombianos — */
function formatPrice(num) {
  return '$' + num.toLocaleString('es-CO');
}


/* — Actualizar el contador en el ícono del carrito — */
function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalItems;

  // Animación de "rebote" para llamar la atención
  cartCount.classList.add('bump');
  setTimeout(() => cartCount.classList.remove('bump'), 300);
}


/* — Renderizar todos los items del carrito en el panel — */
function renderCart() {
  // Vaciar el contenido actual (excepto el estado vacío)
  cartItems.innerHTML = '';

  if (cart.length === 0) {
    // Mostrar mensaje de carrito vacío
    cartItems.appendChild(cartEmpty.cloneNode(true));
    cartFooter.style.display = 'none';
    return;
  }

  // Mostrar footer con total
  cartFooter.style.display = 'flex';

  // Crear un elemento HTML por cada item del carrito
  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.setAttribute('data-id', item.id);

    el.innerHTML = `
      <img class="cart-item-img"
           src="${item.img}"
           alt="${item.name}"
           onerror="this.src='https://via.placeholder.com/56x56/FFF8F0/D4410A?text=🍽️'" />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn qty-minus" data-id="${item.id}" aria-label="Quitar uno">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn qty-plus"  data-id="${item.id}" aria-label="Agregar uno">+</button>
      </div>
      <button class="cart-item-remove" data-id="${item.id}" aria-label="Eliminar">
        <i class="fas fa-trash-alt"></i>
      </button>
    `;

    cartItems.appendChild(el);
  });

  // Actualizar el total en la parte inferior
  cartTotal.textContent = formatPrice(calcTotal());

  // Generar mensaje de WhatsApp con el pedido completo
  updateWhatsAppLink();
}


/* — Actualizar el link de WhatsApp con el resumen del pedido — */
function updateWhatsAppLink() {
  let msg = '¡Hola! Quiero hacer el siguiente pedido:\n\n';

  cart.forEach(item => {
    msg += `• ${item.name} x${item.qty} — ${formatPrice(item.price * item.qty)}\n`;
  });

  msg += `\n*Total: ${formatPrice(calcTotal())}*`;
  msg += '\n\n¿Podría confirmarme disponibilidad? 🙏';

  const encoded = encodeURIComponent(msg);
  checkoutBtn.href = `https://wa.me/573001234567?text=${encoded}`;
}


/* — Agregar item al carrito — */
function addToCart(name, price, img) {
  // Crear un id único basado en el nombre (simplificado)
  const id = name.toLowerCase().replace(/\s+/g, '-');

  // Verificar si ya existe en el carrito
  const existingIndex = cart.findIndex(item => item.id === id);

  if (existingIndex >= 0) {
    // Si ya existe, solo incrementar la cantidad
    cart[existingIndex].qty++;
  } else {
    // Si no existe, agregarlo con cantidad 1
    cart.push({ id, name, price: parseInt(price), img, qty: 1 });
  }

  saveCart();
  updateCartCount();
  renderCart();

  // Mostrar notificación de confirmación
  showToast(`✅ ${name} agregado al carrito`);
}


/* — Cambiar cantidad de un item — */
function changeQty(id, change) {
  const index = cart.findIndex(item => item.id === id);
  if (index < 0) return;

  cart[index].qty += change;

  // Si la cantidad llega a 0, eliminar el item
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  updateCartCount();
  renderCart();
}


/* — Eliminar un item del carrito — */
function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartCount();
  renderCart();
}


/* — Vaciar todo el carrito — */
clearCartBtn.addEventListener('click', () => {
  if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
    cart = [];
    saveCart();
    updateCartCount();
    renderCart();
    showToast('🗑️ Carrito vaciado');
  }
});


/* — Delegación de eventos para botones del carrito —
   En lugar de agregar listeners a cada botón,
   escuchamos en el contenedor padre (más eficiente)
*/
cartItems.addEventListener('click', (e) => {
  const target = e.target.closest('[data-id]');
  if (!target) return;

  const id = target.getAttribute('data-id');

  if (target.classList.contains('qty-plus')) {
    changeQty(id, +1);
  } else if (target.classList.contains('qty-minus')) {
    changeQty(id, -1);
  } else if (target.classList.contains('cart-item-remove')) {
    removeItem(id);
  }
});


/* — Escuchar clicks en TODOS los botones "Agregar al carrito"
   (tanto en las tarjetas del menú como en las promos)
*/
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-cart-btn');
  if (!btn) return;

  const name  = btn.getAttribute('data-name');
  const price = btn.getAttribute('data-price');
  const img   = btn.getAttribute('data-img');

  if (name && price) {
    addToCart(name, price, img);
  }
});


/* ============================================================
   8. TOAST / NOTIFICACIÓN FLOTANTE
   Pequeño mensaje que aparece y desaparece automáticamente
   para confirmar acciones del usuario
============================================================ */

// Crear el contenedor de toasts si no existe
let toastContainer = document.querySelector('.toast-container');
if (!toastContainer) {
  toastContainer = document.createElement('div');
  toastContainer.className = 'toast-container';
  toastContainer.style.cssText = `
    position: fixed;
    bottom: 5rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 3000;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    pointer-events: none;
  `;
  document.body.appendChild(toastContainer);
}

function showToast(message, duration = 2500) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    background: rgba(26,10,0,0.92);
    color: white;
    padding: 0.65rem 1.25rem;
    border-radius: 9999px;
    font-size: 0.88rem;
    font-family: 'Lato', sans-serif;
    font-weight: 700;
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    animation: toastIn 0.3s ease forwards;
    white-space: nowrap;
    border: 1px solid rgba(255,255,255,0.1);
  `;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  // Insertar keyframes si no existen
  if (!document.querySelector('#toast-styles')) {
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      @keyframes toastIn  { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
      @keyframes toastOut { from { opacity:1; transform:translateY(0) } to { opacity:0; transform:translateY(-10px) } }
    `;
    document.head.appendChild(style);
  }

  // Eliminar el toast después de la duración especificada
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}


/* ============================================================
   9. INICIALIZACIÓN
   Ejecutar al cargar la página
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Mostrar el conteo inicial si había items guardados
  updateCartCount();
  renderCart();

  // Pequeña animación de entrada para el primer elemento reveal visible
  setTimeout(() => {
    revealElements.forEach(el => revealObserver.observe(el));
  }, 100);

  console.log('🔥 La Brasa Dorada — Restaurante cargado correctamente');
});
