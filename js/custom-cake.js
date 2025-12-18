/* ========================================================= 
   ملف: custom-cake.js
   إدارة صفحة طلب الكيك الخاص
   ========================================================= */

window.updateCustomCake = function () {
    const typeSelect = document.getElementById('cakeType');
    const sizeSelect = document.getElementById('cakeSize');
    const fillingSelect = document.getElementById('cakeFilling');
    const messageInput = document.getElementById('cakeMessage');
    // const notesInput = document.getElementById('cakeNotes'); // Not used in pricing but in cart

    if (!typeSelect || !sizeSelect || !fillingSelect) return;

    // 1. Get Values
    const typePrice = parseFloat(typeSelect.options[typeSelect.selectedIndex].getAttribute('data-price') || 0);
    const sizeFactor = parseFloat(sizeSelect.options[sizeSelect.selectedIndex].getAttribute('data-factor') || 1);
    const fillingPrice = parseFloat(fillingSelect.options[fillingSelect.selectedIndex].getAttribute('data-price') || 0);
    const hasMessage = messageInput && messageInput.value.trim().length > 0;
    const messagePrice = hasMessage ? 5.00 : 0;

    // 2. Calculate Total
    const total = (typePrice * sizeFactor) + fillingPrice + messagePrice;

    // 3. Update UI - Preview Text
    const typeText = typeSelect.options[typeSelect.selectedIndex].text.split('(')[0].trim();
    const sizeText = sizeSelect.options[sizeSelect.selectedIndex].text.split('(')[0].trim();

    // Fix text splitting for Filling if it contains (
    let fillingText = fillingSelect.options[fillingSelect.selectedIndex].text;
    if (fillingText.includes('(')) fillingText = fillingText.split('(')[0].trim();

    const titleEl = document.getElementById('previewTitle');
    if (titleEl) titleEl.textContent = typeText;

    const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    const sizeEl = document.getElementById('previewSize');
    if (sizeEl) sizeEl.textContent = (isAr ? 'الحجم: ' : 'Size: ') + sizeText;

    const fillEl = document.getElementById('previewFilling');
    if (fillEl) fillEl.textContent = (isAr ? 'الحشوة: ' : 'Filling: ') + fillingText;

    const previewMsgEl = document.getElementById('previewMessage');
    if (previewMsgEl) {
        if (hasMessage) {
            previewMsgEl.textContent = `"${messageInput.value}"`;
            previewMsgEl.style.display = 'block';
        } else {
            previewMsgEl.style.display = 'none';
            previewMsgEl.textContent = '';
        }
    }

    // 4. Update UI - Price
    const priceEl = document.getElementById('totalCakePrice');
    if (priceEl) priceEl.textContent = total.toFixed(2) + ' D.L';

    // 5. Update UI - Image
    const typeKey = typeSelect.value;
    // customCakeImages defined in data.js
    const imgPath = (typeof customCakeImages !== 'undefined') ? (customCakeImages[typeKey] || customCakeImages['vanilla']) : 'images/cake_img/photo_2025-12-17_03-34-01.jpg';

    const imgEl = document.getElementById('cakePreviewImage');
    if (imgEl) {
        // Use getAssetUrl helper
        imgEl.src = (typeof getAssetUrl === 'function') ? getAssetUrl(imgPath) : imgPath;

        // Simple scale effect based on size
        if (sizeSelect.value === 'large') {
            imgEl.style.transform = 'scale(1.1)';
        } else if (sizeSelect.value === 'small') {
            imgEl.style.transform = 'scale(0.9)';
        } else {
            imgEl.style.transform = 'scale(1.0)';
        }
    }
};

window.addCustomCakeToCart = function () {
    const typeSelect = document.getElementById('cakeType');
    const sizeSelect = document.getElementById('cakeSize');
    const fillingSelect = document.getElementById('cakeFilling');
    const messageInput = document.getElementById('cakeMessage');
    const notesInput = document.getElementById('cakeNotes');

    if (!typeSelect || !sizeSelect) return;

    // Calc Price again
    const typePrice = parseFloat(typeSelect.options[typeSelect.selectedIndex].getAttribute('data-price') || 0);
    const sizeFactor = parseFloat(sizeSelect.options[sizeSelect.selectedIndex].getAttribute('data-factor') || 1);
    const fillingPrice = parseFloat(fillingSelect.options[fillingSelect.selectedIndex].getAttribute('data-price') || 0);
    const hasMessage = messageInput && messageInput.value.trim().length > 0;
    const messagePrice = hasMessage ? 5.00 : 0;
    const finalPrice = (typePrice * sizeFactor) + fillingPrice + messagePrice;

    const typeText = typeSelect.options[typeSelect.selectedIndex].text.split('(')[0].trim();
    const sizeText = sizeSelect.options[sizeSelect.selectedIndex].text.split('(')[0].trim();

    // Create unique ID
    const uniqueId = Date.now();
    const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    const typeKey = typeSelect.value;
    const imgPath = (typeof customCakeImages !== 'undefined') ? (customCakeImages[typeKey] || customCakeImages['vanilla']) : 'images/cake_img/photo_2025-12-17_03-34-01.jpg';

    const customItem = {
        id: 'custom-' + uniqueId,
        name: (isAr ? 'كيك خاص: ' : 'Custom Cake: ') + typeText,
        name_ar: 'كيك خاص: ' + typeText,
        name_en: 'Custom Cake: ' + typeText,
        price: finalPrice,
        image: imgPath,
        quantity: 1,
        flavorId: 0,
        flavorName: sizeText + (hasMessage ? ' + 📝' : ''),
        isCustom: true,
        details: {
            type: typeSelect.value,
            size: sizeSelect.value,
            filling: fillingSelect.value,
            message: messageInput ? messageInput.value : '',
            notes: notesInput ? notesInput.value : ''
        }
    };

    if (typeof addToCart === 'function') addToCart(customItem);

    const msg = isAr ? 'تم إضافة الكيك الخاص للسلة بنجاح!' : 'Custom Cake added to cart successfully!';
    if (typeof showToast === 'function') showToast(msg);

    // Reset inputs
    if (messageInput) messageInput.value = '';
    if (notesInput) notesInput.value = '';
    updateCustomCake();
};

window.initCustomCakePage = function () {
    const cakeForm = document.getElementById('customCakeForm');
    if (cakeForm) {
        // Bind events to inputs
        const inputs = cakeForm.querySelectorAll('select, input, textarea');
        inputs.forEach(input => {
            input.addEventListener('change', window.updateCustomCake);
            input.addEventListener('input', window.updateCustomCake);
        });

        // Initial update
        window.updateCustomCake();
    }
};
