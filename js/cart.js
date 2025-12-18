/* ========================================================= 
   ملف: cart.js
   إدارة سلة التسوق (إضافة، تعديل، حذف، حفظ، عرض)
   ========================================================= */

let cart = JSON.parse(localStorage.getItem('nouraSweetCart')) || [];

function saveCart() {
    localStorage.setItem('nouraSweetCart', JSON.stringify(cart));
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(span => {
        span.textContent = totalItems;
    });
}


function findItemInCart(item) {
    return cart.findIndex(i => i.id == item.id && i.flavorId == item.flavorId);
}


/**
 * إضافة عنصر للسلة
 */
function addToCart(item) {
    const existingIndex = findItemInCart(item);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += item.quantity;
    } else {
        cart.push(item);
    }
    saveCart();
    updateCartCount();

    // إذا كنا في صفحة السلة، نقوم بإعادة العرض
    if (document.getElementById('cartItems')) {
        renderCart();
    }
}

/**
 * تعديل الكمية (يتم استدعاؤها من واجهة السلة)
 */

window.updateItemQuantity = function (itemId, flavorId, newQuantity) {
    const index = cart.findIndex(i => i.id == itemId && i.flavorId == flavorId);
    if (index > -1 && newQuantity > 0) {
        cart[index].quantity = newQuantity;
    } else if (newQuantity <= 0) {
        removeItem(itemId, flavorId);
        return;
    }
    saveCart();
    updateCartCount();
    if (document.getElementById('cartItems')) renderCart();
}


/**
 * حذف عنصر من السلة
 */

window.removeItem = function (itemId, flavorId) {
    cart = cart.filter(i => !(i.id == itemId && i.flavorId == flavorId));
    saveCart();
    updateCartCount();
    if (document.getElementById('cartItems')) renderCart();
}


function getShippingCost() {
    if (!cart || cart.length === 0) return 0;
    if (typeof isNewYearPromoActive === 'function' && isNewYearPromoActive()) return 0;
    return 5.00;
}

function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = getShippingCost();
    const total = subtotal + shipping;
    return { subtotal, shipping, total };
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    if (!cartItemsContainer) return;

    let itemsHTML = '';
    const totals = calculateTotal();
    // currentLang يفترض أنه معرف في main.js أو data.js (سنجعل main.js يديره)
    // لكن للاحتياط نستخدم قيمة افتراضية إذا لم يكن موجوداً، أو نعتمد على المتغير العام
    // سنفترض وجود currentLang كمتغير عام من main.js
    const isArabic = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    if (cart.length === 0) {
        const textEmpty = (translations && translations[currentLang]) ? translations[currentLang].empty_cart : 'Cart is empty';
        itemsHTML = `<p class="text-center text-muted py-5" data-i18n="empty_cart">${textEmpty}</p>`;
        const cartSummary = document.getElementById('cartSummary');
        if (cartSummary) cartSummary.classList.add('d-none');
    } else {
        const cartSummary = document.getElementById('cartSummary');
        if (cartSummary) cartSummary.classList.remove('d-none');

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            const flavorLabel = isArabic ? 'النكهة' : 'Flavor';
            // استخدام getAssetUrl من utils.js
            const imgSrc = (typeof getAssetUrl === 'function') ? getAssetUrl(item.image) : item.image;

            // ... (inside renderCart loop)
            // Use quotes for string IDs (Custom Cakes have string IDs like 'custom-123')
            const idParam = typeof item.id === 'string' ? `'${item.id}'` : item.id;

            itemsHTML += `
                <div class="card cart-item-card mb-3 p-3" style="background-color: var(--color-section-bg);">
                    <div class="row g-0 align-items-center">
                        <div class="col-3 col-md-2">
                            <img src="${imgSrc}" alt="${item.name}" class="cart-img img-fluid">
                        </div>
                        <div class="col-9 col-md-4">
                            <div class="card-body p-0 pe-md-3">
                                <h6 class="mb-1 fw-bold" style="color: var(--color-primary);">${item.name}</h6>
                                <small class="text-muted">${flavorLabel}: ${item.flavorName}</small>
                                <span class="d-md-none d-block fw-bold">${item.price.toFixed(2)} D.L.</span>
                            </div>
                        </div>
                        
                        <div class="col-6 col-md-2 text-center d-none d-md-block">
                             <span class="fw-bold">${item.price.toFixed(2)} D.L.</span>
                        </div>
                        
                        <div class="col-7 col-md-2 text-center mt-2 mt-md-0">
                            <div class="input-group input-group-sm qty-control mx-auto" style="max-width: 100px;">
                                <button class="btn custom-btn-secondary" type="button" onclick="updateItemQuantity(${idParam}, ${item.flavorId}, ${item.quantity - 1})">-</button>
                                <input type="number" class="form-control text-center cart-qty-input" value="${item.quantity}" min="1" onchange="updateItemQuantity(${idParam}, ${item.flavorId}, parseInt(this.value))">
                                <button class="btn custom-btn-secondary" type="button" onclick="updateItemQuantity(${idParam}, ${item.flavorId}, ${item.quantity + 1})">+</button>
                            </div>
                        </div>

                        <div class="col-3 col-md-2 text-center mt-2 mt-md-0">
                            <span class="fw-bold total-item-price" style="color: var(--color-secondary);">${itemTotal.toFixed(2)} D.L.</span>
                        </div>
                        
                        <div class="col-2 col-md-1 text-center mt-2 mt-md-0">
                            <button class="btn btn-sm btn-outline-danger delete-item-btn" onclick="removeItem(${idParam}, ${item.flavorId})">
                                <i class='bx bx-trash'></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;

        });

        const subtotalEl = document.getElementById('subtotalPrice');
        if (subtotalEl) subtotalEl.textContent = totals.subtotal.toFixed(2);

        const shippingEl = document.getElementById('shippingPrice');
        if (shippingEl) shippingEl.textContent = totals.shipping.toFixed(2);

        const totalEl = document.getElementById('totalPrice');
        if (totalEl) totalEl.textContent = totals.total.toFixed(2);

        const shippingLabelEl = document.querySelector('#cartSummary [data-i18n="shipping"]');
        if (shippingLabelEl && translations[currentLang]) {
            shippingLabelEl.textContent = (typeof isNewYearPromoActive === 'function' && isNewYearPromoActive() && cart.length > 0)
                ? translations[currentLang].shipping_free
                : translations[currentLang].shipping;
        }
    }

    cartItemsContainer.innerHTML = itemsHTML;
}

/**
 * الذهاب للدفع
 */
function handleCheckout() {
    if (cart.length === 0) {
        if (typeof showToast === 'function') showToast(translations[currentLang].empty_cart);
        return;
    }
    // الانتقال للصفحة: مراعاة المسار النسبي
    // إذا كنا في html/ فالمسار هو checkout.html
    // إذا كنا في index.html فالمسار هو html/checkout.html
    // سنستخدم window.location.pathname ونعدل
    if (window.location.pathname.includes('/html/')) {
        window.location.href = 'checkout.html';
    } else {
        window.location.href = 'html/checkout.html';
    }
}
