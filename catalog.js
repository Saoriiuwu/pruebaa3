document.addEventListener('DOMContentLoaded', function() {
    // Menu toggle functionality
    const menuToggle = document.getElementById('menu-toggle');
    const menuOverlay = document.getElementById('menu-overlay');
    const menuLinks = document.querySelectorAll('.menu-links li');
    const menuPhoto = document.getElementById('menu-photo');

    menuToggle.addEventListener('click', function() {
        menuOverlay.classList.toggle('active');
    });

    menuLinks.forEach(link => {
        link.addEventListener('mouseenter', function() {
            const imgSrc = this.getAttribute('data-img');
            menuPhoto.src = imgSrc;
        });
    });

    // Filter functionality
    const sizeButtons = document.querySelectorAll('.size-btn');
    const colorButtons = document.querySelectorAll('.color-btn');
    const priceSlider = document.querySelector('.price-slider');

    // guard price slider if missing
    if (priceSlider) priceSlider.addEventListener('input', filterProducts);

    sizeButtons.forEach(button => {
        button.addEventListener('click', function() {
            button.classList.toggle('active');
            filterProducts();
        });
    });

    colorButtons.forEach(button => {
        button.addEventListener('click', function() {
            button.classList.toggle('active');
            filterProducts();
        });
    });


    function filterProducts() {
        // Implementar la lógica de filtrado aquí
        const selectedSizes = Array.from(document.querySelectorAll('.size-checkbox:checked')).map(i=>i.value);
        const selectedColors = Array.from(document.querySelectorAll('.color-checkbox:checked')).map(i=>i.value);
        const selectedCats = Array.from(document.querySelectorAll('.cat-checkbox:checked')).map(i=>i.value);
        const min = minPriceInput ? parseInt(minPriceInput.value,10) : 0;
        const max = maxPriceInput ? parseInt(maxPriceInput.value,10) : Infinity;

        const cards = document.querySelectorAll('.product-card');
        cards.forEach(card => {
            const cat = card.dataset.category || '';
            const price = parseFloat(card.dataset.price) || 0;
            const sizes = (card.dataset.sizes||'').split(',').map(s=>s.trim()).filter(Boolean);
            const colors = (card.dataset.colors||'').split(',').map(s=>s.trim()).filter(Boolean);

            let pass = true;

            // category filter
            if (selectedCats.length) {
                if (!selectedCats.includes(cat)) pass = false;
            }

            // size filter
            if (selectedSizes.length) {
                const hasSize = selectedSizes.some(s => sizes.includes(s));
                if (!hasSize) pass = false;
            }

            // color filter
            if (selectedColors.length) {
                const hasColor = selectedColors.some(c => colors.includes(c));
                if (!hasColor) pass = false;
            }

            // price filter
            if (!(price >= min && price <= max)) pass = false;

            card.style.display = pass ? '' : 'none';
        });
    }

    // Detectar la categoría desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        // Implementar la lógica de filtrado por categoría
        console.log('Filtering by category:', category);
    }

    /* --- New: Filter panel open/close and accordion --- */
    const openFiltersBtn = document.getElementById('open-filters');
    const closeFiltersBtn = document.getElementById('close-filters');
    const filterPanel = document.getElementById('filter-panel');

    if (openFiltersBtn && filterPanel) {
        openFiltersBtn.addEventListener('click', () => {
            const isActive = filterPanel.classList.toggle('active');
            updateFilterButton(isActive);
        });
    }
    if (closeFiltersBtn && filterPanel) {
        closeFiltersBtn.addEventListener('click', () => { filterPanel.classList.remove('active'); updateFilterButton(false); });
    }

    document.querySelectorAll('.accordion-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const content = btn.nextElementSibling;
            if (!content) return;
            
            const isCurrentlyActive = content.classList.contains('active');
            
            // Cerrar todas las secciones del acordeón
            document.querySelectorAll('.accordion-content').forEach(otherContent => {
                otherContent.classList.remove('active');
                // También rotar la flecha hacia abajo
                const toggle = otherContent.previousElementSibling;
                if (toggle && toggle.querySelector('.chev')) {
                    toggle.querySelector('.chev').textContent = '▾';
                }
            });
            
            // Si la sección no estaba activa, abrirla
            if (!isCurrentlyActive) {
                content.classList.add('active');
                // Rotar la flecha hacia arriba
                const chevron = btn.querySelector('.chev');
                if (chevron) {
                    chevron.textContent = '▴';
                }
            }
        });
    });

    /* Custom range slider logic */
    const minPriceInput = document.getElementById('min-price');
    const maxPriceInput = document.getElementById('max-price');
    const thumbMin = document.getElementById('thumb-min');
    const thumbMax = document.getElementById('thumb-max');
    const sliderRange = document.getElementById('slider-range');
    const priceMinDisplay = document.getElementById('price-min-display');
    const priceMaxDisplay = document.getElementById('price-max-display');
    
    const MIN_PRICE = 0;
    const MAX_PRICE = 2000;
    let minValue = 32;
    let maxValue = 2000;
    
    function updateSliderVisuals() {
        const minPercent = ((minValue - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
        const maxPercent = ((maxValue - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
        
        if (thumbMin) thumbMin.style.left = `calc(${minPercent}% - 10px)`;
        if (thumbMax) thumbMax.style.right = `calc(${100 - maxPercent}% - 10px)`;
        if (sliderRange) {
            sliderRange.style.left = `${minPercent}%`;
            sliderRange.style.right = `${100 - maxPercent}%`;
        }
        if (priceMinDisplay) priceMinDisplay.textContent = `${minValue}$`;
        if (priceMaxDisplay) priceMaxDisplay.textContent = `${maxValue}$`;
        if (minPriceInput) minPriceInput.value = minValue;
        if (maxPriceInput) maxPriceInput.value = maxValue;
    }
    
    function initCustomSlider() {
        if (!thumbMin || !thumbMax) return;
        
        let isDragging = null;
        
        function handleMouseDown(thumb, isMin) {
            return function(e) {
                isDragging = isMin ? 'min' : 'max';
                e.preventDefault();
            };
        }
        
        function handleMouseMove(e) {
            if (!isDragging) return;
            
            const slider = document.querySelector('.price-range-slider');
            const rect = slider.getBoundingClientRect();
            const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
            const value = Math.round(MIN_PRICE + (percent / 100) * (MAX_PRICE - MIN_PRICE));
            
            if (isDragging === 'min') {
                minValue = Math.min(value, maxValue - 10);
            } else {
                maxValue = Math.max(value, minValue + 10);
            }
            
            updateSliderVisuals();
            filterProducts();
        }
        
        function handleMouseUp() {
            isDragging = null;
        }
        
        thumbMin.addEventListener('mousedown', handleMouseDown(thumbMin, true));
        thumbMax.addEventListener('mousedown', handleMouseDown(thumbMax, false));
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        
        updateSliderVisuals();
    }
    
    initCustomSlider();

    const applyBtn = document.querySelector('.apply-filters');
    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            // Collect filter values (example)
            const selectedSizes = Array.from(document.querySelectorAll('.size-checkbox:checked')).map(i=>i.value);
            const selectedColors = Array.from(document.querySelectorAll('.color-checkbox:checked')).map(i=>i.value);
            const min = minPriceInput ? minPriceInput.value : '';
            const max = maxPriceInput ? maxPriceInput.value : '';
            console.log('Apply filters', { selectedSizes, selectedColors, min, max });
            filterPanel.classList.remove('active');
            filterProducts();
        });
    }

    // Real-time listeners for checkboxes/radios
    function attachRealtimeListeners(){
        document.querySelectorAll('.size-checkbox, .color-checkbox, .cat-checkbox, input[name="sort"]').forEach(function(el){
            el.addEventListener('change', filterProducts);
        });
        // if there are custom size buttons (.size-btn) they already call filterProducts on click
    }
    attachRealtimeListeners();

    // Initial filter run to set visibility
    filterProducts();

    function updateFilterButton(isOpen) {
        if (!openFiltersBtn) return;
        const btnLabel = openFiltersBtn.querySelector('.btn-label');
        const btnIcon = openFiltersBtn.querySelector('.sliders-icon');
        
        if (isOpen) {
            if (btnLabel) btnLabel.textContent = '✕';
            if (btnIcon) btnIcon.style.display = 'none';
            openFiltersBtn.setAttribute('aria-expanded','true');
            openFiltersBtn.classList.add('active');
        } else {
            if (btnLabel) btnLabel.textContent = 'FILTRAR Y ORDENAR';
            if (btnIcon) btnIcon.style.display = 'flex';
            openFiltersBtn.setAttribute('aria-expanded','false');
            openFiltersBtn.classList.remove('active');
        }
    }

    // Reset filters functionality
    const resetButton = document.querySelector('.reset-filters');
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            // Reset all checkboxes
            const allCheckboxes = document.querySelectorAll('input[type="checkbox"]:checked');
            allCheckboxes.forEach(checkbox => {
                checkbox.checked = false;
            });

            // Reset all radio buttons
            const allRadios = document.querySelectorAll('input[type="radio"]:checked');
            allRadios.forEach(radio => {
                radio.checked = false;
            });

            // Reset price slider to default values
            const minPriceInput = document.getElementById('min-price');
            const maxPriceInput = document.getElementById('max-price');
            const minPriceDisplay = document.getElementById('price-min-display');
            const maxPriceDisplay = document.getElementById('price-max-display');
            
            if (minPriceInput && maxPriceInput) {
                minPriceInput.value = 32;
                maxPriceInput.value = 2000;
                if (minPriceDisplay) minPriceDisplay.textContent = '32$';
                if (maxPriceDisplay) maxPriceDisplay.textContent = '2000$';
                
                // Reset slider visual position
                updateSliderVisuals();
            }

            // Show all products
            const allProducts = document.querySelectorAll('.product-card');
            allProducts.forEach(product => {
                product.style.display = 'block';
            });

            // Close the filter panel
            closeFilters();
        });
    }
});