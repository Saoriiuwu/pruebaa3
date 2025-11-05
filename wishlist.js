// Wishlist functionality
class WishlistManager {
  constructor() {
    this.wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    this.updateWishlistCount();
    this.initializeWishlistPage();
  }

  // Añadir producto al wishlist
  addToWishlist(productId, productData) {
    if (!this.isInWishlist(productId)) {
      const wishlistItem = {
        id: productId,
        ...productData,
        dateAdded: new Date().toISOString()
      };
      
      this.wishlist.push(wishlistItem);
      this.saveWishlist();
      this.updateWishlistCount();
      this.animateWishlistIcon();
      
      // Actualizar corazones en otras páginas
      if (typeof updateWishlistHearts === 'function') {
        updateWishlistHearts();
      }
      
      return true;
    }
    return false;
  }

  // Remover producto del wishlist
  removeFromWishlist(productId) {
    this.wishlist = this.wishlist.filter(item => item.id !== productId);
    this.saveWishlist();
    this.updateWishlistCount();
    this.renderWishlistPage();
    
    // Actualizar corazones en otras páginas
    if (typeof updateWishlistHearts === 'function') {
      updateWishlistHearts();
    }
  }

  // Verificar si un producto está en el wishlist
  isInWishlist(productId) {
    return this.wishlist.some(item => item.id === productId);
  }

  // Guardar wishlist en localStorage
  saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
  }

  // Actualizar contador del wishlist
  updateWishlistCount() {
    const countElement = document.getElementById('wishlist-count');
    const heartIcon = document.querySelector('.wishlist-icon-container i');
    
    if (countElement) {
      countElement.textContent = this.wishlist.length;
      countElement.style.display = this.wishlist.length > 0 ? 'flex' : 'none';
    }
    
    // Cambiar el ícono del corazón según si hay elementos
    if (heartIcon) {
      if (this.wishlist.length > 0) {
        heartIcon.classList.remove('far');
        heartIcon.classList.add('fas');
      } else {
        heartIcon.classList.remove('fas');
        heartIcon.classList.add('far');
      }
    }
  }

  // Animación del icono de wishlist
  animateWishlistIcon() {
    const wishlistContainer = document.querySelector('.wishlist-icon-container');
    if (wishlistContainer) {
      wishlistContainer.classList.add('wishlist-added');
      setTimeout(() => {
        wishlistContainer.classList.remove('wishlist-added');
      }, 600);
    }
  }

  // Inicializar página de wishlist
  initializeWishlistPage() {
    if (window.location.pathname.includes('wishlist.html')) {
      this.renderWishlistPage();
    }
  }

  // Renderizar página de wishlist
  renderWishlistPage() {
    const wishlistProducts = document.getElementById('wishlist-products');
    const wishlistEmpty = document.getElementById('wishlist-empty');
    
    if (!wishlistProducts || !wishlistEmpty) return;

    if (this.wishlist.length === 0) {
      wishlistEmpty.style.display = 'block';
      wishlistProducts.style.display = 'none';
    } else {
      wishlistEmpty.style.display = 'none';
      wishlistProducts.style.display = 'grid';
      wishlistProducts.className = 'wishlist-grid';
      
      wishlistProducts.innerHTML = this.wishlist.map(item => this.createWishlistProductHTML(item)).join('');
    }
  }

  // Crear HTML para producto en wishlist
  createWishlistProductHTML(item) {
    // Determinar el color principal basado en la imagen
    const colorMap = {
      'producto1': { name: 'Negro', color: '#000000' },
      'producto2': { name: 'Marrón', color: '#8B4513' },
      'producto3': { name: 'Cognac', color: '#A0522D' },
      'producto4': { name: 'Café', color: '#654321' },
      'producto5': { name: 'Negro', color: '#000000' }
    };
    
    // Extraer número de producto de la imagen o ID
    const productNumber = item.image ? item.image.match(/producto(\d+)/) : item.id.match(/\d+/);
    const colorInfo = productNumber ? colorMap[`producto${productNumber[1]}`] : { name: 'Negro', color: '#000000' };
    
    return `
      <article class="wishlist-product-card" data-product-id="${item.id}">
        <div class="wishlist-product-image">
          <div class="wishlist-heart-icon" onclick="wishlistManager.removeFromWishlist('${item.id}')" title="Remover de lista de deseos">
            <i class="fas fa-heart"></i>
          </div>
          <img src="${item.image || '../img/producto' + (productNumber ? productNumber[1] : '1') + '.png'}" alt="${item.name}">
        </div>
        <div class="wishlist-product-info">
          <h3 class="wishlist-product-title">${item.name}</h3>
          <div class="wishlist-color-display">
            <span class="wishlist-color-label">Color</span>
            <div class="wishlist-color-swatch" style="background-color: ${colorInfo.color}"></div>
          </div>
          <div class="wishlist-product-actions">
            <a href="product-detail.html?id=${item.id}" class="wishlist-btn">
              Ver Producto
            </a>
            <button class="wishlist-btn wishlist-btn-secondary" onclick="addToCart('${item.id}')">
              Añadir al Carrito
            </button>
          </div>
        </div>
      </article>
    `;
  }

  // Obtener datos del producto desde el elemento DOM
  getProductDataFromElement(productElement) {
    const productLink = productElement.querySelector('a[href*="product-detail.html"]');
    const productId = productLink ? new URLSearchParams(productLink.href.split('?')[1]).get('id') : null;
    
    return {
      name: productElement.querySelector('h3')?.textContent || '',
      description: productElement.querySelector('.product-description')?.textContent || '',
      price: productElement.querySelector('.product-price')?.textContent || '',
      image: productElement.querySelector('img')?.src || '',
      category: productElement.dataset.category || '',
      sizes: productElement.dataset.sizes || '',
      colors: productElement.dataset.colors || ''
    };
  }
}

// Inicializar wishlist manager
const wishlistManager = new WishlistManager();

// Ensure counter and icon are updated immediately after creation
setTimeout(() => {
  if (typeof wishlistManager !== 'undefined') {
    wishlistManager.updateWishlistCount();
  }
}, 100);

// Ensure wishlist counter and icon are updated when page loads
document.addEventListener('DOMContentLoaded', function() {
  if (typeof wishlistManager !== 'undefined') {
    wishlistManager.updateWishlistCount();
  }
});

// Update wishlist counter and icon when page becomes visible (for page refresh/navigation)
document.addEventListener('visibilitychange', function() {
  if (!document.hidden && typeof wishlistManager !== 'undefined') {
    wishlistManager.updateWishlistCount();
  }
});

// Función para manejar clicks en corazones de productos
function handleWishlistClick(event, productId) {
  event.preventDefault();
  event.stopPropagation();
  
  const heartIcon = event.target;
  const productCard = heartIcon.closest('.product-card');
  const productData = wishlistManager.getProductDataFromElement(productCard);
  
  if (wishlistManager.isInWishlist(productId)) {
    wishlistManager.removeFromWishlist(productId);
    heartIcon.classList.remove('active', 'fas');
    heartIcon.classList.add('far');
  } else {
    if (wishlistManager.addToWishlist(productId, productData)) {
      heartIcon.classList.add('active', 'fas');
      heartIcon.classList.remove('far');
    }
  }
}

// Inicializar corazones en productos cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
  // Actualizar estados de corazones basado en wishlist actual
  updateWishlistHearts();
});

// Actualizar estados visuales de los corazones
function updateWishlistHearts() {
  const heartIcons = document.querySelectorAll('.fav');
  heartIcons.forEach(heart => {
    const productCard = heart.closest('.product-card');
    const productLink = productCard.querySelector('a[href*="product-detail.html"]');
    if (productLink) {
      const productId = new URLSearchParams(productLink.href.split('?')[1]).get('id');
      if (wishlistManager.isInWishlist(productId)) {
        heart.classList.add('active');
        heart.classList.remove('far');
        heart.classList.add('fas');
      } else {
        heart.classList.remove('active');
        heart.classList.remove('fas');
        heart.classList.add('far');
      }
    }
  });
}

// Función para añadir al carrito desde wishlist
function addToCart(productId) {
  // Obtener los datos del producto desde el wishlist
  const wishlistItem = wishlistManager.wishlist.find(item => item.id === productId);
  
  if (wishlistItem) {
    // Use existing cartManager or wait for it to be available
    if (typeof window.cartManager === 'undefined') {
      console.log('CartManager not ready yet, waiting...');
      setTimeout(() => addToCart(productId), 100);
      return;
    }
    
    if (typeof window.cartManager !== 'undefined') {
      // Añadir al carrito usando el CartManager
      window.cartManager.addToCart(productId, {
        name: wishlistItem.name,
        price: wishlistItem.price || 350, // Precio por defecto si no está definido
        image: wishlistItem.image
      });
      
      // Mostrar notificación de éxito
      showNotification('Producto añadido al carrito');
    } else {
      // Fallback: guardar en localStorage directamente
      let cart = JSON.parse(localStorage.getItem('cart')) || [];
      const existingItem = cart.find(item => item.id === productId);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
          id: productId,
          name: wishlistItem.name,
          price: wishlistItem.price || 350,
          image: wishlistItem.image,
          quantity: 1
        });
      }
      
      localStorage.setItem('cart', JSON.stringify(cart));
      showNotification('Producto añadido al carrito');
      
      // Actualizar contador si existe
      const cartCount = document.getElementById('cart-count');
      if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'block' : 'none';
      }
    }
  }
}

// Función para mostrar notificaciones
function showNotification(message) {
  // Crear elemento de notificación
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.innerHTML = `
    <i class="fas fa-check-circle"></i>
    <span>${message}</span>
  `;
  
  // Añadir al body
  document.body.appendChild(notification);
  
  // Mostrar con animación
  setTimeout(() => notification.classList.add('show'), 100);
  
  // Ocultar después de 3 segundos
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => document.body.removeChild(notification), 300);
  }, 3000);
}