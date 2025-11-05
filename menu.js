// Funcionalidad del menú desplegable
document.addEventListener('DOMContentLoaded', () => {

  // --- Elementos del menú ---
  const menuToggle = document.getElementById('menu-toggle');
  const menuIcon = menuToggle?.querySelector('.hamburger');
  const header = document.querySelector('.header');
  const menu = document.getElementById('menu');
  const overlay = document.querySelector('.menu-overlay');
  const photo = document.getElementById('menu-photo');
  const items = document.querySelectorAll('.menu-links li');

  // --- Abrir / cerrar menú ---
  if (menuToggle && menu && overlay && header && menuIcon) {
    menuToggle.addEventListener('click', () => {
      menu.classList.toggle('active');
      overlay.classList.toggle('active');
      header.classList.toggle('active');
      menuIcon.classList.toggle('open');
    });

    // Cerrar menú si se hace clic fuera
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        menu.classList.remove('active');
        overlay.classList.remove('active');
        header.classList.remove('active');
        menuIcon.classList.remove('open');
      }
    });

    // Cerrar menú al hacer clic en un enlace
    const menuLinks = document.querySelectorAll('.menu-links a');
    menuLinks.forEach(link => {
      link.addEventListener('click', () => {
        menu.classList.remove('active');
        overlay.classList.remove('active');
        header.classList.remove('active');
        menuIcon.classList.remove('open');
      });
    });
  }

  // --- Hover de items para cambiar imagen ---
  if (photo && items.length) {
    const defaultSrc = photo.src; // guardar imagen original
    items.forEach(item => {
      const newImg = item.getAttribute('data-img');
      if (!newImg) return;

      item.addEventListener('mouseenter', () => {
        photo.src = newImg;
      });

      item.addEventListener('mouseleave', () => {
        photo.src = defaultSrc;
      });
    });
  }

  console.log('Menu functionality loaded successfully');
});