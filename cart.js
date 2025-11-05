// Cart functionality
class CartManager {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem('cart')) || [];
    this.checkCompletedOrder();
    this.updateCartCount();
    this.initializeCartPage();
  }

  // Check if order was completed and handle accordingly
  checkCompletedOrder() {
    const orderCompleted = localStorage.getItem('orderCompleted');
    const orderCompletedTime = localStorage.getItem('orderCompletedTime');
    
    if (orderCompleted && orderCompletedTime) {
      const timeSinceOrder = Date.now() - parseInt(orderCompletedTime);
      // If more than 24 hours have passed since order completion, clear the cart
      if (timeSinceOrder > 24 * 60 * 60 * 1000) {
        this.cart = [];
        this.saveCart();
        localStorage.removeItem('orderCompleted');
        localStorage.removeItem('orderCompletedTime');
      }
    }
  }

  // Add product to cart
  addToCart(productId, productData) {
    const existingItem = this.cart.find(item => item.id === productId);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      const cartItem = {
        id: productId,
        ...productData,
        quantity: 1,
        dateAdded: new Date().toISOString()
      };
      this.cart.push(cartItem);
    }
    
    this.saveCart();
    this.updateCartCount();
    this.animateCartIcon();
    this.renderCartPage();
    return true;
  }

  // Add product to cart with specific quantity
  addToCartWithQuantity(productId, productData, quantity = 1) {
    const existingItem = this.cart.find(item => item.id === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      const cartItem = {
        id: productId,
        ...productData,
        quantity: quantity,
        dateAdded: new Date().toISOString()
      };
      this.cart.push(cartItem);
    }
    
    this.saveCart();
    this.updateCartCount();
    this.animateCartIcon();
    this.renderCartPage();
    return true;
  }

  // Remove product from cart
  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCart();
    this.updateCartCount();
    this.renderCartPage();
  }

  // Update quantity
  updateQuantity(productId, quantity) {
    const item = this.cart.find(item => item.id === productId);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
      } else {
        item.quantity = quantity;
        this.saveCart();
        this.updateCartCount();
        this.renderCartPage();
      }
    }
  }

  // Remove last item from cart (for header counter double-click)
  removeLastItem() {
    if (this.cart.length > 0) {
      const lastItem = this.cart[this.cart.length - 1];
      if (lastItem.quantity > 1) {
        lastItem.quantity--;
      } else {
        this.cart.pop();
      }
      this.saveCart();
      this.updateCartCount();
      this.renderCartPage();
      this.animateCartIcon();
      
      // Show feedback
      console.log('Producto eliminado del carrito');
    }
  }

  // Get cart total
  getCartTotal() {
    return this.cart.reduce((total, item) => {
      let price = item.price;
      if (typeof price === 'string') {
        price = parseFloat(price.replace(/[€,$]/g, '')) || 0;
      } else {
        price = parseFloat(price) || 0;
      }
      return total + (price * (item.quantity || 1));
    }, 0);
  }

  // Get cart item count
  getCartItemCount() {
    return this.cart.reduce((count, item) => count + item.quantity, 0);
  }

  // Save cart to localStorage
  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  // Update cart counter in header
  updateCartCount() {
    // Update all cart count elements (in case there are multiple)
    const countElements = document.querySelectorAll('#cart-count, .cart-count');
    countElements.forEach(countElement => {
      const count = this.getCartItemCount();
      countElement.textContent = count;
      countElement.setAttribute('data-count', count);
      
      // Mostrar/ocultar el contador usando CSS classes y display
      if (count > 0) {
        countElement.style.display = 'flex';
        countElement.classList.remove('empty');
        
        // Add double-click event to remove last item
        if (!countElement.hasAttribute('data-remove-handler')) {
          countElement.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.removeLastItem();
          });
          countElement.setAttribute('data-remove-handler', 'true');
          countElement.style.cursor = 'pointer';
          countElement.title = 'Doble clic para eliminar último producto';
        }
      } else {
        countElement.style.display = 'none';
        countElement.classList.add('empty');
      }
    });
  }

  // Animate cart icon
  animateCartIcon() {
    const cartContainer = document.querySelector('.cart-icon-container');
    if (cartContainer) {
      cartContainer.classList.add('cart-updated');
      setTimeout(() => {
        cartContainer.classList.remove('cart-updated');
      }, 600);
    }
  }

  // Initialize cart page
  initializeCartPage() {
    if (window.location.pathname.includes('cart.html')) {
      console.log('Initializing cart page with items:', this.cart);
      
      // Force reload cart from localStorage to ensure latest data
      const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
      if (savedCart.length > 0) {
        this.cart = savedCart;
        console.log('Reloaded cart from localStorage:', this.cart);
      }
      
      this.renderCartPage();
      this.initializeDiscountCode();
      this.updateCartCount();
    }
  }

  // Render cart page
  renderCartPage() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (!cartItemsContainer) return;
    
    console.log('Rendering cart page. Cart items:', this.cart);
    console.log('Cart length:', this.cart.length);

    if (this.cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="empty-cart">
          <i class="fas fa-shopping-bag"></i>
          <h2>Tu carrito está vacío</h2>
          <p>Descubre nuestra colección y añade productos a tu carrito</p>
          <a href="catalog-mocasines.html" class="btn-explore">Explorar Productos</a>
        </div>
      `;
    } else {
      cartItemsContainer.innerHTML = this.cart.map(item => this.createCartItemHTML(item)).join('');
    }

    this.updateSummary();
  }

  // Create cart item HTML
  createCartItemHTML(item) {
    const colorMap = {
      'producto1': 'Negro',
      'producto2': 'Marrón', 
      'producto3': 'Cognac',
      'producto4': 'Café',
      'producto5': 'Negro'
    };

    const productNumber = item.image ? item.image.match(/producto(\d+)/) : item.id.match(/\d+/);
    const color = productNumber ? colorMap[`producto${productNumber[1]}`] : 'Negro';

    return `
      <div class="cart-item" data-product-id="${item.id}">
        <div class="cart-item-image">
          <img src="${item.image || '../img/producto' + (productNumber ? productNumber[1] : '1') + '.png'}" alt="${item.name}">
        </div>
        <div class="cart-item-info">
          <h3 class="cart-item-title">${item.name}</h3>
          <div class="cart-item-details">
            <span class="cart-item-size">Talla: ${item.size || '42'}</span>
            <span class="cart-item-color">Color: ${color}</span>
          </div>
          <div class="cart-item-price">€ ${typeof item.price === 'number' ? item.price.toFixed(2).replace('.', ',') : item.price}</div>
        </div>
        <div class="cart-item-quantity">
          <span class="quantity-label">Cantidad</span>
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="window.cartManager.updateQuantity('${item.id}', ${(item.quantity || 1) - 1})">‹</button>
            <span class="quantity-display">${item.quantity || 1}</span>
            <button class="quantity-btn" onclick="window.cartManager.updateQuantity('${item.id}', ${(item.quantity || 1) + 1})">›</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="window.cartManager.removeFromCart('${item.id}')">
          <span>Eliminar</span>
          <i class="far fa-trash-alt"></i>
        </button>
      </div>
    `;
  }

  // Update summary section
  updateSummary() {
    const subtotalElement = document.getElementById('subtotal');
    const discountElement = document.getElementById('discount');
    const totalElement = document.getElementById('total');

    if (!subtotalElement) return;

    const subtotal = this.getCartTotal();
    const discountAmount = this.calculateDiscount(subtotal);
    const total = subtotal - discountAmount;

    subtotalElement.textContent = `€ ${subtotal.toFixed(2).replace('.', ',')}`;
    discountElement.textContent = `-€ ${discountAmount.toFixed(2).replace('.', ',')}`;
    totalElement.textContent = `€ ${total.toFixed(2).replace('.', ',')}`;
  }

  // Calculate discount based on applied code
  calculateDiscount(subtotal) {
    const appliedCode = localStorage.getItem('appliedDiscountCode');
    switch(appliedCode) {
      case 'PADRE10':
        return subtotal * 0.10;
      case 'NUEVA15':
        return subtotal * 0.15;
      default:
        return subtotal * 0.10; // Default 10% discount
    }
  }

  // Initialize discount code functionality
  initializeDiscountCode() {
    const applyBtn = document.querySelector('.discount-apply-btn');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const select = document.querySelector('.discount-select');
        const selectedCode = select.value;
        
        if (selectedCode) {
          localStorage.setItem('appliedDiscountCode', selectedCode);
          this.updateSummary();
          
          // Show success message
          this.showDiscountMessage('Código aplicado correctamente');
        }
      });
    }
  }

  // Show discount message
  showDiscountMessage(message) {
    const existingMessage = document.querySelector('.discount-message');
    if (existingMessage) {
      existingMessage.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = 'discount-message';
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #28a745;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      font-family: 'COPRGTL';
      font-size: 14px;
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(messageDiv);

    setTimeout(() => {
      messageDiv.remove();
    }, 3000);
  }

  // Get product data from DOM element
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
      colors: productElement.dataset.colors || '',
      size: '42' // Default size
    };
  }
}

// Cart manager will be initialized in DOMContentLoaded event

// Update cart count when window gets focus (user returns to tab)
window.addEventListener('focus', function() {
  if (typeof window.cartManager !== 'undefined') {
    console.log('Window gained focus, reloading cart from localStorage');
    // Reload cart from localStorage in case it was updated in another tab
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    window.cartManager.cart = savedCart;
    console.log('Cart after focus reload:', window.cartManager.cart);
    window.cartManager.updateCartCount();
    
    // If we're on cart page, re-render to show current items
    if (window.location.pathname.includes('cart.html')) {
      window.cartManager.renderCartPage();
    }
  }
});

// Function to add product to cart from product pages
function addToCart(productId, productData = null) {
  if (!productData) {
    // If no product data provided, try to get from current page
    const productElement = document.querySelector(`[data-product-id="${productId}"]`) || 
                           document.querySelector('.product-card');
    if (productElement) {
      productData = window.cartManager.getProductDataFromElement(productElement);
    } else {
      // Default data if can't find element
      productData = {
        name: 'Producto',
        price: '€ 500,00',
        image: '../img/producto1.png'
      };
    }
  }
  
  window.cartManager.addToCart(productId, productData);
  
  // Show confirmation message
  showAddToCartMessage('Producto añadido al carrito');
}

// Function to remove from cart
function removeFromCart(productId) {
  window.cartManager.removeFromCart(productId);
}

// Show add to cart message
function showAddToCartMessage(message) {
  const existingMessage = document.querySelector('.cart-message');
  if (existingMessage) {
    existingMessage.remove();
  }

  const messageDiv = document.createElement('div');
  messageDiv.className = 'cart-message';
  messageDiv.textContent = message;
  messageDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #000;
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    font-family: 'COPRGTB';
    font-size: 12px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;

  document.body.appendChild(messageDiv);

  setTimeout(() => {
    messageDiv.remove();
  }, 2500);
}

// Add animation CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .cart-icon-container.cart-added {
    animation: cartPulse 0.6s ease-in-out;
  }
  
  @keyframes cartPulse {
    0% { transform: scale(1); }
    25% { transform: scale(1.2); }
    50% { transform: scale(1.1); }
    75% { transform: scale(1.15); }
    100% { transform: scale(1); }
  }
`;
document.head.appendChild(style);

// Initialize cart when the page loads
document.addEventListener('DOMContentLoaded', function() {
  window.cartManager = new CartManager();
  
  // Update cart counter immediately on page load
  setTimeout(() => {
    window.cartManager.updateCartCount();
  }, 100);
  
  // Utility functions for development (can be removed in production)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.testCartCounter = function() {
      const testProduct = {
        id: 'test-' + Date.now(),
        name: 'PRODUCTO DE PRUEBA',
        price: 500,
        image: '../img/oxford.jpg',
        size: '42'
      };
      window.cartManager.addToCart(testProduct.id, testProduct);
      console.log('Producto añadido. Total en carrito:', window.cartManager.getCartItemCount());
    };
    
    window.clearCart = function() {
      window.cartManager.cart = [];
      window.cartManager.saveCart();
      window.cartManager.updateCartCount();
      console.log('Carrito limpiado');
    };
  }
  
  // Global function to clear cart (always available)
  window.resetCartCounter = function() {
    window.cartManager.cart = [];
    window.cartManager.saveCart();
    window.cartManager.updateCartCount();
    window.cartManager.renderCartPage();
    console.log('Contador del carrito reseteado a cero');
  };
  
  // Add event listeners for "Add to Cart" buttons if they exist
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn, .btn-add-cart');
  addToCartButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Try to get product data from the button's data attributes or parent element
      const productCard = this.closest('.product-card') || this.closest('.product-item');
      if (productCard) {
        const productData = {
          id: productCard.dataset.productId || Date.now().toString(),
          name: productCard.querySelector('.product-title')?.textContent || 'Producto',
          price: parseFloat(productCard.querySelector('.current-price')?.textContent?.replace(/[^0-9.]/g, '')) || 0,
          image: productCard.querySelector('.product-image img')?.src || '../img/default-product.jpg',
          size: productCard.querySelector('.selected-size')?.textContent || 'N/A'
        };
        
        window.cartManager.addToCart(productData);
        
        // Show feedback
        const originalText = this.textContent;
        this.textContent = 'Añadido ✓';
        this.style.backgroundColor = '#27ae60';
        
        setTimeout(() => {
          this.textContent = originalText;
          this.style.backgroundColor = '';
        }, 2000);
      }
    });
  });
});

// Ensure cart counter is updated when page loads
document.addEventListener('DOMContentLoaded', function() {
  if (typeof cartManager !== 'undefined') {
    console.log('DOM loaded, ensuring cart is up to date');
    // Always reload from localStorage on page load
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    cartManager.cart = savedCart;
    console.log('Cart loaded on DOM ready:', cartManager.cart);
    
    cartManager.updateCartCount();
    
    // If we're on cart page, render the items
    if (window.location.pathname.includes('cart.html')) {
      cartManager.renderCartPage();
    }
  }
  // Clean up old orders
  cleanupOldOrders();
});

// Update cart counter when page becomes visible (for page refresh/navigation)
document.addEventListener('visibilitychange', function() {
  if (!document.hidden && typeof cartManager !== 'undefined') {
    // Reload cart from localStorage when page becomes visible
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    if (savedCart.length !== cartManager.cart.length) {
      console.log('Cart mismatch detected, reloading from localStorage');
      cartManager.cart = savedCart;
    }
    cartManager.updateCartCount();
    
    // If we're on cart page, re-render
    if (window.location.pathname.includes('cart.html')) {
      cartManager.renderCartPage();
    }
  }
});

// Enhanced persistence: save cart on various events to ensure data is preserved
window.addEventListener('beforeunload', function() {
  if (typeof cartManager !== 'undefined') {
    cartManager.saveCart();
  }
});

window.addEventListener('pagehide', function() {
  if (typeof cartManager !== 'undefined') {
    cartManager.saveCart();
  }
});

// Periodic save to ensure cart persistence (every 30 seconds)
setInterval(function() {
  if (typeof cartManager !== 'undefined') {
    cartManager.saveCart();
  }
}, 30000);

// Save cart when user presses back button or navigates
window.addEventListener('popstate', function() {
  if (typeof cartManager !== 'undefined') {
    cartManager.saveCart();
    setTimeout(() => cartManager.updateCartCount(), 100);
  }
});

// Function to proceed to checkout with validation
function proceedToCheckout() {
  // Check if cart has items
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  if (cart.length === 0) {
    alert('Tu carrito está vacío. Añade productos antes de continuar con el checkout.');
    return;
  }
  
  // Clear any previous order completion flags
  localStorage.removeItem('orderCompleted');
  localStorage.removeItem('orderCompletedTime');
  
  // Save cart state before proceeding
  if (typeof cartManager !== 'undefined') {
    cartManager.saveCart();
  }
  
  // Navigate to checkout
  window.location.href = 'checkout-shipping.html';
}

// Function to clean up old completed orders (call periodically)
function cleanupOldOrders() {
  const orderCompletedTime = localStorage.getItem('orderCompletedTime');
  if (orderCompletedTime) {
    const timeSinceOrder = Date.now() - parseInt(orderCompletedTime);
    // If more than 7 days have passed, clean up
    if (timeSinceOrder > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem('orderCompleted');
      localStorage.removeItem('orderCompletedTime');
      localStorage.removeItem('lastOrder');
    }
  }
}