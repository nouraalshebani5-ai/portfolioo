/* ========================================================= 
   ملف: products.js
   إدارة عرض المنتجات، المودال، والمنطق المرتبط بالأسعار والخصومات
   ========================================================= */

/* ------------------- منطق الأسعار والخصومات ------------------- */

function getDiscountPercent(product) {
    const key = getCategoryKey(product);
    if (key === 'eastern sweets' || (product && product.category_ar === 'حلويات شرقية')) return 0.20;
    return 0;
}

function getEffectiveBasePrice(product) {
    const base = Number(product && product.price ? product.price : 0);
    const d = getDiscountPercent(product);
    return base * (1 - d);
}

function formatPriceHtml(product) {
    const d = getDiscountPercent(product);
    const original = Number(product && product.price ? product.price : 0);
    const discounted = getEffectiveBasePrice(product);
    if (d > 0) {
        return `<span class="text-decoration-line-through text-muted me-2">${original.toFixed(2)}</span><span style="color: var(--color-secondary);">${discounted.toFixed(2)}</span>`;
    }
    return `${discounted.toFixed(2)}`;
}

/* ------------------- إدارة Flavor Slider ------------------- */
const flavorIntervals = {};

function switchFlavorImage(container) {
    const images = container.querySelectorAll('.product-flavor-image');
    if (images.length < 2) return;

    let activeIndex = -1;
    images.forEach((img, index) => {
        if (img.classList.contains('active-flavor-image')) {
            activeIndex = index;
            img.classList.remove('active-flavor-image');
        }
    });

    const nextIndex = (activeIndex + 1) % images.length;
    images[nextIndex].classList.add('active-flavor-image');
}

window.startFlavorSlider = function (productId) {
    const container = document.getElementById(`flavor-slider-${productId}`);
    if (!container) return;
    const images = container.querySelectorAll('.product-flavor-image');
    if (images.length < 2) return;
    stopFlavorSlider(productId);
    flavorIntervals[productId] = setInterval(() => {
        switchFlavorImage(container);
    }, 1500);
}

window.stopFlavorSlider = function (productId) {
    if (flavorIntervals[productId]) {
        clearInterval(flavorIntervals[productId]);
        delete flavorIntervals[productId];
    }
    const container = document.getElementById(`flavor-slider-${productId}`);
    if (container) {
        const images = container.querySelectorAll('.product-flavor-image');
        images.forEach((img, index) => {
            img.classList.remove('active-flavor-image');
            if (index === 0) img.classList.add('active-flavor-image');
        });
    }
}

/* ------------------- عرض المنتجات والفلترة ------------------- */
let productsFilters = { query: '', categoryKey: 'all', minPrice: '', maxPrice: '' };
let productsControlsInitialized = false;

function getFilteredProducts() {
    const query = String(productsFilters.query || '').toLowerCase();
    const selectedCat = productsFilters.categoryKey || 'all';

    const min = parseFloat(productsFilters.minPrice);
    const max = parseFloat(productsFilters.maxPrice);
    const minOk = !Number.isNaN(min);
    const maxOk = !Number.isNaN(max);

    // currentLang global from bootstrapping
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    return products.filter(p => {
        if (selectedCat !== 'all' && getCategoryKey(p) !== selectedCat) return false;

        const name = isArabic ? p.name_ar : p.name_en;
        if (query && String(name || '').toLowerCase().indexOf(query) === -1) return false;

        const effective = getEffectiveBasePrice(p);
        if (minOk && effective < min) return false;
        if (maxOk && effective > max) return false;

        return true;
    });
}

window.renderProductsPage = function () {
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    const list = getFilteredProducts();
    let html = '';
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    if (!list.length) {
        grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-muted">${translations[currentLang].no_products_found}</div></div>`;
        return;
    }

    list.forEach(product => {
        const name = isArabic ? product.name_ar : product.name_en;
        const category = isArabic ? product.category_ar : product.category_en;
        const desc = isArabic ? product.description_ar : product.description_en;
        const discount = getDiscountPercent(product);
        const showFreeShipping = (typeof isNewYearPromoActive === 'function' && isNewYearPromoActive());

        // Generate Flavor Images or Fallback to Main Image
        let flavorsHTML = '';
        if (product.flavors && product.flavors.length > 0) {
            flavorsHTML = product.flavors.map((flavor, index) => `
                <img src="${getAssetUrl(flavor.image)}" class="product-flavor-image ${index === 0 ? 'active-flavor-image' : ''}" data-flavor-id="${flavor.id}" alt="${isArabic ? flavor.name_ar : flavor.name_en}">
            `).join('');
        } else if (product.image) {
            // Fallback for products without flavors (like Cupcake House)
            flavorsHTML = `<img src="${getAssetUrl(product.image)}" class="product-flavor-image active-flavor-image" alt="${name}">`;
        }

        html += `
             <div class="col">
                <div class="card h-100 product-card shadow-sm" data-id="${product.id}" 
                     onmouseenter="startFlavorSlider(${product.id})" onmouseleave="stopFlavorSlider(${product.id})">

                    <div class="product-badges">
                        ${discount > 0 ? `<span class="product-badge product-badge-discount"><i class='bx bxs-discount'></i> -20%</span>` : ''}
                        ${showFreeShipping ? `<span class="product-badge product-badge-free"><i class='bx bxs-truck'></i> ${translations[currentLang].promo_free_shipping}</span>` : ''}
                    </div>

                    <div class="product-hover-panel" onclick="event.stopPropagation();">
                        <div>
                            <div class="product-hover-title">${name}</div>
                            <div class="text-muted small">${category}</div>
                            <p class="product-hover-desc">${desc}</p>
                        </div>
                        <div class="product-hover-actions">
                            <button class="btn custom-btn-primary" onclick="openProductDetailModal(${product.id})">${translations[currentLang].view_details}</button>
                            <div class="fw-bold" style="color: var(--color-primary);">
                                ${formatPriceHtml(product)} D.L.
                            </div>
                        </div>
                    </div>

                    <div class="flavor-slider-container" id="flavor-slider-${product.id}" onclick="openProductDetailModal(${product.id})">
                        ${flavorsHTML}
                    </div>

                    <div class="card-body d-flex flex-column" onclick="openProductDetailModal(${product.id})">
                        <h5 class="card-title fw-bold" style="color: var(--color-primary);">${name}</h5>
                        <p class="card-text text-muted small">${category}</p>
                        <div class="mt-auto pt-2 d-flex justify-content-between align-items-center">
                            <h4 class="fw-bold" style="color: var(--color-primary);">${formatPriceHtml(product)} D.L.</h4>
                        </div>
                    </div>
                    <div class="product-actions-hidden">
                        <div class="quick-add-to-cart">
                            <input type="number" class="form-control quick-qty-input me-2 text-center" value="1" min="1" id="qty-${product.id}">
                            <button class="btn custom-btn-primary w-100" onclick="event.stopPropagation(); handleAddToCartFromQuickAdd(${product.id})">
                                <i class='bx bx-cart-add'></i> <span data-i18n="add_to_cart">${translations[currentLang].add_to_cart}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}

window.renderProductsPromoBanner = function () {
    const banner = document.getElementById('productsPromoBanner');
    if (!banner) return;

    let html = '';
    html += `
        <div class="promo-pill">
            <span class="promo-pill-icon"><i class='bx bxs-discount'></i></span>
            <span>${translations[currentLang].promo_eastern_discount}</span>
        </div>
    `;

    if (typeof isNewYearPromoActive === 'function' && isNewYearPromoActive()) {
        html += `
            <div class="promo-pill">
                <span class="promo-pill-icon"><i class='bx bxs-party'></i></span>
                <span>${translations[currentLang].promo_free_shipping}</span>
            </div>
        `;
    }
    banner.innerHTML = html;
}

window.initProductsPageControls = function () {
    if (productsControlsInitialized) return;
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    const searchInput = document.getElementById('productSearchInput');
    const categorySelect = document.getElementById('categoryFilter');
    const minPriceInput = document.getElementById('minPriceFilter');
    const maxPriceInput = document.getElementById('maxPriceFilter');
    const clearBtn = document.getElementById('clearFiltersBtn');

    if (!searchInput || !categorySelect || !minPriceInput || !maxPriceInput || !clearBtn) return;

    const applyFilters = () => {
        productsFilters.query = (searchInput.value || '').trim();
        productsFilters.categoryKey = categorySelect.value || 'all';
        productsFilters.minPrice = minPriceInput.value;
        productsFilters.maxPrice = maxPriceInput.value;
        renderProductsPromoBanner();
        renderProductsPage();
    };

    let searchDebounce = null;
    searchInput.addEventListener('input', () => {
        if (searchDebounce) clearTimeout(searchDebounce);
        searchDebounce = setTimeout(applyFilters, 120);
    });

    categorySelect.addEventListener('change', applyFilters);
    minPriceInput.addEventListener('input', applyFilters);
    maxPriceInput.addEventListener('input', applyFilters);

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        categorySelect.value = 'all';
        minPriceInput.value = '';
        maxPriceInput.value = '';
        productsFilters = { query: '', categoryKey: 'all', minPrice: '', maxPrice: '' };
        applyFilters();
    });

    productsControlsInitialized = true;

    window.refreshProductsUI = function () {
        if (!document.getElementById('productGrid')) return;
        populateCategoryFilter();
        renderProductsPromoBanner();
        renderProductsPage();
    };

    populateCategoryFilter();
    renderProductsPromoBanner();
}

function populateCategoryFilter() {
    const select = document.getElementById('categoryFilter');
    if (!select) return;
    const previous = select.value || productsFilters.categoryKey || 'all';
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    const map = {};
    products.forEach(p => {
        const key = getCategoryKey(p);
        if (!key) return;
        if (!map[key]) {
            map[key] = isArabic ? p.category_ar : p.category_en;
        }
    });

    const keys = Object.keys(map).sort((a, b) => map[a].localeCompare(map[b]));
    let html = `<option value="all">${translations[currentLang].all_categories}</option>`;
    keys.forEach(k => {
        html += `<option value="${k}">${map[k]}</option>`;
    });

    select.innerHTML = html;
    select.value = previous;
    if (!select.value) select.value = 'all';
}

/* ------------------- Product Modal Logic ------------------- */
let currentProduct = null;
let currentFlavor = null;

window.openProductDetailModal = function (productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (product.id === 999) {
        // --- Custom Logic for Cupcake House ---
        const modal = new bootstrap.Modal(document.getElementById('productDetailModal'));
        const modalBody = document.querySelector('#productDetailModal .modal-body');



        // Determine robust image path prefix
        // If we are in the 'html' subdirectory (e.g. product.html, cart.html), go up one level.
        // If we are in root (index.html), go directly to images.
        const path = window.location.pathname;
        const isHtmlSubfolder = path.indexOf('/html/') !== -1 || path.indexOf('\\html\\') !== -1;
        const imgPrefix = isHtmlSubfolder ? '../' : '';

        // Save original content to restore later (preventing page reload)
        const originalContent = modalBody.innerHTML;

        // Custom Inline CSS
        const customStyle = `
        <style>
            .cupcake-house-wrapper {
                background: #ffb6c1;
                font-family: 'Tajawal', sans-serif;
                color: #333;
                border-radius: 15px;
                overflow: hidden;
                position: relative;
                min-height: 600px;
            }
            .cupcake-header {
                font-family: 'Dancing Script', cursive;
                font-size: 2.5rem;
                color: #fff;
                text-align: center;
                padding-top: 20px;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
            }
            .tranding-slider { height: 520px !important; position: relative; width: 100%; overflow: hidden; }
            .tranding-slide { 
                width: 320px !important; 
                height: 480px !important; 
                position: relative;
                display: flex !important;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }
            .cupcake-image-box {
                width: 100%;
                height: 350px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .tranding-slide img { 
                width: 100%; 
                height: 100%; 
                object-fit: contain; 
                filter: drop-shadow(0 10px 15px rgba(0,0,0,0.3)); 
                cursor: pointer;
            }
            .cupcake-info {
                text-align: center;
                padding: 15px;
                background: rgba(255, 255, 255, 0.9);
                border-radius: 10px;
                margin-top: 10px;
                width: 90%;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            }
            .cupcake-info h5 {
                font-family: 'Dancing Script', cursive;
                font-size: 1.5rem;
                color: #ff69b4;
                margin-bottom: 5px;
            }
            .cupcake-info p {
                font-size: 1.2rem;
                font-weight: bold;
                color: #333;
                margin: 0;
            }
            .swiper-slide-active .cupcake-info { 
                transform: scale(1.05); 
                transition: 0.3s; 
            }
            .swiper-pagination-bullet { background-color: #fff; }
            
            .slider-arrow {
                position: absolute;
                top: 50%;
                width: 3.5rem;
                height: 3.5rem;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.4);
                backdrop-filter: blur(5px);
                z-index: 10;
                display: flex;
                justify-content: center;
                align-items: center;
                cursor: pointer;
                color: #fff;
                font-size: 2rem;
                transform: translateY(-50%);
                transition: 0.3s;
            }
            .slider-arrow:hover { background: rgba(255, 255, 255, 0.7); color: #ffb6c1; }
            .swiper-button-prev { left: 2rem; }
            .swiper-button-next { right: 2rem; }
            .swiper-button-next::after, .swiper-button-prev::after { content: ''; }
        </style>
        `;

        const cupcakeFlavors = {
            1: { name_ar: 'كب كيك الفراولة', name_en: 'Strawberry Cupcake', price: 5.00 },
            2: { name_ar: 'كب كيك الفانيليا', name_en: 'Vanilla Cupcake', price: 5.00 },
            3: { name_ar: 'كب كيك الشوكولاتة', name_en: 'Chocolate Cupcake', price: 5.00 },
            4: { name_ar: 'كب كيك التوت الأزرق', name_en: 'Blueberry Cupcake', price: 5.00 },
            5: { name_ar: 'كب كيك الليمون', name_en: 'Lemon Cupcake', price: 5.00 }
        };

        const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

        const customHTML = `
            ${customStyle}
            <div class="cupcake-house-wrapper">
                <div class="cupcake-header">Enjoy Tasty Cupcakes 🧁</div>
                
                <div class="swiper tranding-slider">
                    <div class="swiper-wrapper">
                        <!-- Cupcake 1 -->
                        <div class="swiper-slide tranding-slide">
                            <div class="cupcake-image-box">
                                <img src="${imgPrefix}images/cupcake/1.png" alt="Cupcake 1" ondblclick="handleCupcakeDoubleClick(1)">
                            </div>
                            <div class="cupcake-info">
                                <h5>${isArabic ? cupcakeFlavors[1].name_ar : cupcakeFlavors[1].name_en}</h5>
                                <p>${cupcakeFlavors[1].price.toFixed(2)} D.L.</p>
                            </div>
                        </div>
                        <!-- Cupcake 2 -->
                        <div class="swiper-slide tranding-slide">
                            <div class="cupcake-image-box">
                                <img src="${imgPrefix}images/cupcake/2.png" alt="Cupcake 2" ondblclick="handleCupcakeDoubleClick(2)">
                            </div>
                            <div class="cupcake-info">
                                <h5>${isArabic ? cupcakeFlavors[2].name_ar : cupcakeFlavors[2].name_en}</h5>
                                <p>${cupcakeFlavors[2].price.toFixed(2)} D.L.</p>
                            </div>
                        </div>
                        <!-- Cupcake 3 -->
                        <div class="swiper-slide tranding-slide">
                            <div class="cupcake-image-box">
                                <img src="${imgPrefix}images/cupcake/3.png" alt="Cupcake 3" ondblclick="handleCupcakeDoubleClick(3)">
                            </div>
                            <div class="cupcake-info">
                                <h5>${isArabic ? cupcakeFlavors[3].name_ar : cupcakeFlavors[3].name_en}</h5>
                                <p>${cupcakeFlavors[3].price.toFixed(2)} D.L.</p>
                            </div>
                        </div>
                        <!-- Cupcake 4 -->
                        <div class="swiper-slide tranding-slide">
                            <div class="cupcake-image-box">
                                <img src="${imgPrefix}images/cupcake/4.png" alt="Cupcake 4" ondblclick="handleCupcakeDoubleClick(4)">
                            </div>
                            <div class="cupcake-info">
                                <h5>${isArabic ? cupcakeFlavors[4].name_ar : cupcakeFlavors[4].name_en}</h5>
                                <p>${cupcakeFlavors[4].price.toFixed(2)} D.L.</p>
                            </div>
                        </div>
                        <!-- Cupcake 5 -->
                        <div class="swiper-slide tranding-slide">
                            <div class="cupcake-image-box">
                                <img src="${imgPrefix}images/cupcake/5.png" alt="Cupcake 5" ondblclick="handleCupcakeDoubleClick(5)">
                            </div>
                            <div class="cupcake-info">
                                <h5>${isArabic ? cupcakeFlavors[5].name_ar : cupcakeFlavors[5].name_en}</h5>
                                <p>${cupcakeFlavors[5].price.toFixed(2)} D.L.</p>
                            </div>
                        </div>
                    </div>
                    <div class="swiper-pagination"></div>
                    <div class="swiper-button-prev slider-arrow">
                        <i class='bx bx-chevron-left'></i>
                    </div>
                    <div class="swiper-button-next slider-arrow">
                        <i class='bx bx-chevron-right'></i>
                    </div>
                </div>
            </div>
        `;

        modalBody.innerHTML = customHTML;

        // Initialize Swiper after delay to ensure DOM update
        setTimeout(() => {
            if (typeof Swiper !== 'undefined') {
                new Swiper('.tranding-slider', {
                    effect: 'coverflow',
                    grabCursor: true,
                    centeredSlides: true,
                    loop: true,
                    slidesPerView: 'auto', // Changed to auto for better 3d effect sizing
                    loopedSlides: 5, // Important for loop mode with few slides
                    speed: 800, // Smoother transition
                    spaceBetween: 10,
                    autoplay: {
                        delay: 2500,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true, // Pause when user hovers (to double click)
                    },
                    observer: true,
                    observeParents: true,
                    coverflowEffect: {
                        rotate: 0,
                        stretch: 0,
                        depth: 100,
                        modifier: 2.5, // Increased depth effect
                        slideShadows: true, // Enable shadows for better 3D look
                    },
                    pagination: {
                        el: '.swiper-pagination',
                        clickable: true,
                    },
                    navigation: {
                        nextEl: '.swiper-button-next',
                        prevEl: '.swiper-button-prev',
                    },
                });
            } else {
                console.error('Swiper not loaded');
            }
        }, 100);

        modal.show();

        // Restore standard modal on close WITHOUT reloading
        const modalElement = document.getElementById('productDetailModal');
        const restoreHandler = function () {
            modalBody.innerHTML = originalContent; // Restore DOM
            modalElement.removeEventListener('hidden.bs.modal', restoreHandler); // Clean up listener
        };
        modalElement.addEventListener('hidden.bs.modal', restoreHandler);

        return;
    }

    // --- Standard Logic ---
    // First, check if we need to restore the modal structure (if it was destroyed by Cupcake House)
    const modalBody = document.querySelector('#productDetailModal .modal-body');
    if (!modalBody.querySelector('.row')) {
        // Re-inject standard structure if missing
        modalBody.innerHTML = `
            <div class="row">
                <div class="col-md-6 mb-4 mb-md-0">
                    <div id="productCarousel" class="carousel slide" data-bs-ride="carousel">
                        <div class="carousel-inner" id="productCarouselInner"></div>
                        <div class="thumbnail-selector mt-3 d-flex justify-content-center" id="thumbnailSelector"></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <h3 class="fw-bold mb-3" id="modalProductName" style="color: var(--color-primary);"></h3>
                    <p class="text-muted small mb-3" id="modalProductCategory"></p>
                    <p id="modalProductDescription"></p>
                    <div id="flavorOptions" class="mb-4"></div>
                    <h4 class="fw-bold mb-3 mt-4" style="color: var(--color-secondary);"><span id="modalProductPrice"></span> D.L.</h4>
                    <div class="d-flex align-items-center mb-4">
                        <label for="modalProductQty" class="me-3 fw-bold" data-i18n="quantity">الكمية:</label>
                        <input type="number" id="modalProductQty" class="form-control" value="1" min="1" style="width: 80px; background-color: var(--color-section-bg); color: var(--color-text);">
                    </div>
                    <button class="btn custom-btn-primary w-100 btn-lg" id="modalAddToCartBtn" onclick="handleAddToCartFromModal()">
                        <i class='bx bx-cart-add me-2'></i> <span data-i18n="add_to_cart">أضف للسلة</span>
                    </button>
                </div>
            </div>
            <hr class="my-4" style="opacity: 0.1;">
            <div class="row">
                <div class="col-12">
                   <h5 class="fw-bold mb-3" style="color: var(--color-primary);" data-i18n="reviews">التقييمات والمراجعات</h5>
                   <div class="d-flex align-items-center mb-4 p-3 rounded-3" style="background-color: var(--color-section-bg);">
                        <div class="display-4 fw-bold me-3" style="color: var(--color-primary);" id="modalAverageRating">0.0</div>
                        <div><div class="fs-5 text-warning" id="modalAverageStars"></div><small class="text-muted"><span id="modalReviewCount">0</span> <span data-i18n="ratings">تقييم</span></small></div>
                   </div>
                   <div class="mb-4">
                        <h6 class="fw-bold mb-2" data-i18n="add_review">أضف تقييمك</h6>
                        <div class="mb-2 rating-input-stars" id="starRatingInput">
                            <i class='bx bx-star fs-3 cursor-pointer' data-value="1"></i>
                            <i class='bx bx-star fs-3 cursor-pointer' data-value="2"></i>
                            <i class='bx bx-star fs-3 cursor-pointer' data-value="3"></i>
                            <i class='bx bx-star fs-3 cursor-pointer' data-value="4"></i>
                            <i class='bx bx-star fs-3 cursor-pointer' data-value="5"></i>
                        </div>
                        <input type="hidden" id="newReviewRating" value="0">
                        <div class="mb-2"><textarea class="form-control" id="newReviewText" rows="2" placeholder="اكتب رأيك هنا..." style="border-radius: 10px;"></textarea></div>
                        <button class="btn btn-sm custom-btn-secondary" onclick="submitReview()"><i class='bx bx-send'></i> <span data-i18n="submit">إرسال</span></button>
                   </div>
                   <div class="reviews-list" id="modalReviewsList" style="max-height: 200px; overflow-y: auto;"></div>
                </div>
            </div>
         `;
        // Re-attach listeners for reviews if needed, generally implicit via onclick attr
        // But logic requires element existence, which we just restored.
    }

    if (product.flavors.length === 1 && !document.getElementById('productDetailModal')) {
        handleAddToCartFromQuickAdd(productId);
        return;
    }

    currentProduct = product;
    const quickQtyInput = document.getElementById(`qty-${productId}`);
    const initialQty = quickQtyInput ? parseInt(quickQtyInput.value) || 1 : 1;

    const modal = new bootstrap.Modal(document.getElementById('productDetailModal'));
    const modalTitle = document.getElementById('modalProductName');
    const modalCategory = document.getElementById('modalProductCategory');
    const modalDescription = document.getElementById('modalProductDescription');
    const flavorOptions = document.getElementById('flavorOptions');

    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');
    modalTitle.textContent = isArabic ? product.name_ar : product.name_en;
    modalCategory.textContent = isArabic ? product.category_ar : product.category_en;
    modalDescription.textContent = isArabic ? product.description_ar : product.description_en;

    flavorOptions.innerHTML = '';

    product.flavors.forEach((flavor, index) => {
        const name = isArabic ? flavor.name_ar : flavor.name_en;
        const inputId = `flavor-${flavor.id}`;
        const checked = index === 0 ? 'checked' : '';
        flavorOptions.innerHTML += `
            <div class="form-check form-check-inline" onclick="selectFlavor(${flavor.id})">
                <input class="form-check-input" type="radio" name="flavorOption" id="${inputId}" value="${flavor.id}" ${checked}>
                <label class="form-check-label" for="${inputId}">
                    ${name} ${flavor.price_add > 0 ? `(+${flavor.price_add.toFixed(2)} D.L.)` : ''}
                </label>
            </div>
        `;
    });

    selectFlavor(product.flavors[0].id);
    document.getElementById('modalProductQty').value = initialQty;

    // Reset Review Inputs using global reviews logic (loaded separately or integrated? Assuming loaded)
    const rInput = document.getElementById('newReviewRating');
    const tInput = document.getElementById('newReviewText');
    if (rInput) rInput.value = '0';
    if (tInput) tInput.value = '';
    const stars = document.querySelectorAll('#starRatingInput i');
    if (stars) stars.forEach(s => { s.classList.remove('bxs-star'); s.classList.add('bx-star'); s.style.color = ''; });

    // Assuming renderReviews is properly exposed from cart or another file? No, reviews were in main.js
    // We should move reviews logic to products.js or reviews.js. I'll include it here.
    renderReviews(productId);

    modal.show();
}

window.selectFlavor = function (flavorId) {
    if (!currentProduct) return;
    const flavor = currentProduct.flavors.find(f => f.id === flavorId);
    if (!flavor) return;
    currentFlavor = flavor;

    const priceDisplay = document.getElementById('modalProductPrice');
    if (priceDisplay) {
        const baseEffective = getEffectiveBasePrice(currentProduct);
        const d = getDiscountPercent(currentProduct);
        const original = currentProduct.price + flavor.price_add;
        const discounted = baseEffective + flavor.price_add;
        if (d > 0) {
            priceDisplay.innerHTML = `<span class="text-decoration-line-through text-muted me-2">${original.toFixed(2)}</span><span style="color: var(--color-secondary);">${discounted.toFixed(2)}</span>`;
        } else {
            priceDisplay.textContent = discounted.toFixed(2);
        }
    }
    updateModalCarousel();
}

function updateModalCarousel() {
    const carouselInner = document.getElementById('productCarouselInner');
    const thumbnailSelector = document.getElementById('thumbnailSelector');
    if (!carouselInner || !thumbnailSelector || !currentProduct || !currentFlavor) return;

    let innerHTML = '';
    let thumbnailHTML = '';
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    currentProduct.flavors.forEach((flavor, index) => {
        const isActive = flavor.id === currentFlavor.id;
        innerHTML += `
            <div class="carousel-item ${isActive ? 'active' : ''}">
                <img src="${getAssetUrl(flavor.image)}" class="d-block w-100" alt="${isArabic ? flavor.name_ar : flavor.name_en}" style="height: 350px; object-fit: cover; border-radius: 15px;">
            </div>
        `;
        thumbnailHTML += `
            <img src="${getAssetUrl(flavor.image)}" class="thumbnail-img ${isActive ? 'active' : ''}" 
                 alt="${isArabic ? flavor.name_ar : flavor.name_en}" 
                 data-bs-target="#productCarousel" 
                 data-bs-slide-to="${index}" 
                 onclick="selectFlavor(${flavor.id});">
        `;
    });

    carouselInner.innerHTML = innerHTML;
    thumbnailSelector.innerHTML = thumbnailHTML;
    const radioInput = document.getElementById(`flavor-${currentFlavor.id}`);
    if (radioInput) radioInput.checked = true;
}

window.handleAddToCartFromModal = function () {
    if (!currentProduct || !currentFlavor) return;
    const qtyInput = document.getElementById('modalProductQty');
    const qty = qtyInput ? (parseInt(qtyInput.value) || 1) : 1;
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    if (qty <= 0) {
        if (typeof showToast === 'function') showToast(isArabic ? "يرجى إدخال كمية صحيحة." : "Please enter a valid quantity.");
        return;
    }

    const baseEffective = getEffectiveBasePrice(currentProduct);
    const item = {
        cartItemId: `${currentProduct.id}-${currentFlavor.id}`,
        id: currentProduct.id,
        name: isArabic ? currentProduct.name_ar : currentProduct.name_en,
        basePrice: baseEffective,
        flavorId: currentFlavor.id,
        flavorName: isArabic ? currentFlavor.name_ar : currentFlavor.name_en,
        flavorAdd: currentFlavor.price_add,
        price: baseEffective + currentFlavor.price_add,
        image: currentFlavor.image,
        quantity: qty
    };

    if (typeof addToCart === 'function') addToCart(item);
    if (typeof showToast === 'function') showToast(translations[currentLang]['added_to_cart']);

    const modalEl = document.getElementById('productDetailModal');
    if (!modalEl) return;
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
}

window.handleAddToCartFromQuickAdd = function (productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    if (product.flavors.length > 1 && document.getElementById('productDetailModal')) {
        openProductDetailModal(productId);
        return;
    }

    const quickQtyInput = document.getElementById(`qty-${productId}`);
    const qty = parseInt(quickQtyInput.value) || 1;
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    if (qty <= 0) {
        if (typeof showToast === 'function') showToast(isArabic ? "يرجى إدخال كمية صحيحة." : "Please enter a valid quantity.");
        return;
    }

    const flavor = product.flavors[0];
    const baseEffective = getEffectiveBasePrice(product);
    const item = {
        cartItemId: `${product.id}-${flavor.id}`,
        id: product.id,
        name: isArabic ? product.name_ar : product.name_en,
        basePrice: baseEffective,
        flavorId: flavor.id,
        flavorName: isArabic ? flavor.name_ar : flavor.name_en,
        flavorAdd: flavor.price_add,
        price: baseEffective + flavor.price_add,
        image: flavor.image,
        quantity: qty
    };

    if (typeof addToCart === 'function') addToCart(item);
    if (typeof showToast === 'function') showToast(translations[currentLang]['added_to_cart_quick']);
}

/* ------------------- Reviews Logic (Integrated Here) ------------------- */
let allReviews = JSON.parse(localStorage.getItem('nouraSweetReviews')) || {};

function getProductReviews(productId) {
    return allReviews[productId] || [];
}

function saveReviews() {
    localStorage.setItem('nouraSweetReviews', JSON.stringify(allReviews));
}

window.renderReviews = function (productId) {
    const listEl = document.getElementById('modalReviewsList');
    if (!listEl) return;

    const rList = getProductReviews(productId);
    let html = '';
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    if (rList.length === 0) {
        listEl.innerHTML = `<p class="text-muted small text-center">${isArabic ? 'لا توجد تقييمات بعد.' : 'No reviews yet.'}</p>`;
    } else {
        rList.forEach(r => {
            let rStars = '';
            for (let i = 1; i <= 5; i++) {
                rStars += (i <= r.rating) ? `<i class='bx bxs-star text-warning'></i>` : `<i class='bx bx-star text-muted'></i>`;
            }
            html += `
                <div class="mb-3 border-bottom pb-2">
                    <div class="d-flex justify-content-between">
                        <div>${rStars}</div>
                        <small class="text-muted">${r.date}</small>
                    </div>
                    <p class="mb-0 small mt-1">${r.text}</p>
                </div>
             `;
        });
        listEl.innerHTML = html;
    }
}

window.submitReview = function () {
    if (!currentProduct) return;
    const ratingInput = document.getElementById('newReviewRating');
    const textInput = document.getElementById('newReviewText');
    const rating = parseInt(ratingInput.value);
    const text = textInput.value.trim();
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    if (rating === 0) {
        if (typeof showToast === 'function') showToast(isArabic ? 'الرجاء اختيار التقييم (النجوم).' : 'Please select a star rating.');
        return;
    }

    if (!allReviews[currentProduct.id]) allReviews[currentProduct.id] = [];
    const newReview = {
        rating: rating,
        text: text,
        date: new Date().toLocaleDateString(isArabic ? 'ar-EG' : 'en-US')
    };

    allReviews[currentProduct.id].push(newReview);
    saveReviews();
    if (typeof showToast === 'function') showToast(isArabic ? 'تم إضافة تقييمك بنجاح!' : 'Review added successfully!');

    ratingInput.value = '0';
    textInput.value = '';
    const stars = document.querySelectorAll('#starRatingInput i');
    stars.forEach(s => {
        s.classList.remove('bxs-star');
        s.classList.add('bx-star');
        s.style.color = '';
    });
    renderReviews(currentProduct.id);
}

/* ------------------- Handler for Cupcake Double Click ------------------- */
window.handleCupcakeDoubleClick = function (cupcakeIndex) {
    // Defines cupcake variations based on the index (1-5)
    // We treat them as part of the "Cupcake House" product (ID 999) but separate items in cart if needed
    // OR we can make them distinct flavors. For now, let's treat them as flavors of ID 999.

    const product = products.find(p => p.id === 999);
    if (!product) return;

    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    // Virtual flavors for the 5 images
    const cupcakeFlavors = {
        1: { name_ar: 'كب كيك الفراولة', name_en: 'Strawberry Cupcake', price: 5.00 },
        2: { name_ar: 'كب كيك الفانيليا', name_en: 'Vanilla Cupcake', price: 5.00 },
        3: { name_ar: 'كب كيك الشوكولاتة', name_en: 'Chocolate Cupcake', price: 5.00 },
        4: { name_ar: 'كب كيك التوت الأزرق', name_en: 'Blueberry Cupcake', price: 5.00 },
        5: { name_ar: 'كب كيك الليمون', name_en: 'Lemon Cupcake', price: 5.00 }
    };

    const variant = cupcakeFlavors[cupcakeIndex] || cupcakeFlavors[1];

    // Determine image prefix again for the object
    const path = window.location.pathname;
    const isHtmlSubfolder = path.indexOf('/html/') !== -1 || path.indexOf('\\html\\') !== -1;
    const imgPrefix = isHtmlSubfolder ? '../' : '';
    const imagePath = `${imgPrefix}images/cupcake/${cupcakeIndex}.png`;

    const item = {
        cartItemId: `999-${cupcakeIndex}`, // Unique ID for this variant
        id: 999,
        name: isArabic ? variant.name_ar : variant.name_en,
        basePrice: variant.price,
        flavorId: cupcakeIndex, // using index as virtual flavor id
        flavorName: isArabic ? 'مخصص' : 'Special',
        flavorAdd: 0,
        price: variant.price, // Individual price
        image: `images/cupcake/${cupcakeIndex}.png`, // Store clean path (helper will fix prefix)
        quantity: 1
    };

    // Force clean path for storage if addToCart/renderCart relies on utils.js getAssetUrl
    // utils.js expects "images/..." usually.

    if (typeof addToCart === 'function') addToCart(item);

    const msg = isArabic
        ? `تم إضافة ${variant.name_ar} إلى السلة!`
        : `${variant.name_en} added to cart!`;

    if (typeof showToast === 'function') showToast(msg);
}
