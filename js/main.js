/* ========================================================= 
   ملف: main.js
   نقطة الدخول الرئيسية (Initialization & Global Events)
   يجمع ويدير التشغيل المبدئي للتطبيق
   ========================================================= */

// Global State
let currentTheme = localStorage.getItem('nouraSweetTheme') || 'light-mode';
let currentLang = localStorage.getItem('nouraSweetLang') || 'ar'; // Used by other scripts

/* ------------------- Theme Management ------------------- */
function applyTheme(theme) {
    document.body.classList.remove('light-mode', 'dark-mode');
    document.body.classList.add(theme || 'light-mode');
    localStorage.setItem('nouraSweetTheme', theme);
    const iconElement = document.querySelector('#darkModeToggle i');
    if (iconElement) {
        iconElement.className = theme === 'dark-mode' ? 'bx bx-sun' : 'bx bx-moon';
    }
}

function setupThemeToggle() {
    applyTheme(currentTheme);
    const toggleHandler = () => {
        currentTheme = currentTheme === 'light-mode' ? 'dark-mode' : 'light-mode';
        applyTheme(currentTheme);
    };
    // Note: Since header is injected dynamically, we might need to attach listener AFTER injection?
    // Or we use event delegation on document body.
    // However, components.js runs and injects immediately.
    // But main.js runs DOMContentLoaded.
    // If components.js injection is synchronous (it is), the elements "exist" in DOM during DOMContentLoaded?
    // Wait, components.js uses insertAdjacentHTML.
    // If scripts are loaded in head or body end, order matters.
    // Assuming scripts at end of body.

    // Better to use delegation for dynamically added buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('#darkModeToggle');
        if (btn) toggleHandler();
    });

    // Initial UI state update (in case button exists)
    const btn = document.getElementById('darkModeToggle');
    if (btn) {
        const iconElement = btn.querySelector('i');
        if (iconElement) iconElement.className = currentTheme === 'dark-mode' ? 'bx bx-sun' : 'bx bx-moon';
    }
}

/* ------------------- Language Management ------------------- */
function applyLanguage(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations && translations[lang] && translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });

    const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
    placeholderElements.forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        if (translations && translations[lang] && translations[lang][key]) {
            element.setAttribute('placeholder', translations[lang][key]);
        }
    });

    const langToggleText = translations[lang]['switch_to_en'];
    // Update buttons if they exist
    const langToggle = document.getElementById('langToggle');
    if (langToggle) langToggle.textContent = langToggleText;
    const langToggleMobile = document.getElementById('langToggleMobile');
    if (langToggleMobile) langToggleMobile.textContent = langToggleText;

    // Cart Tables Update
    if (document.getElementById('cartItems')) {
        const setTxt = (id, k) => { if (document.getElementById(id)) document.getElementById(id).textContent = translations[lang][k]; };
        setTxt('cartColPrice', 'item_price');
        setTxt('cartColQty', 'quantity');
        setTxt('cartColTotal', 'item_total');
        setTxt('cartColAction', 'action');
        setTxt('cartPageTitle', 'cart_page_title');

        if (typeof renderCart === 'function') renderCart();
    }

    if (typeof window.refreshProductsUI === 'function') {
        window.refreshProductsUI();
    }

    // Update Recipes if present
    if (document.getElementById('recipesGrid') && typeof renderRecipesPage === 'function') {
        renderRecipesPage();
    }

    // Update Custom Cake UI if present
    if (document.getElementById('customCakeForm') && typeof updateCustomCake === 'function') {
        updateCustomCake();
    }
}

function setupLangToggle() {
    applyLanguage(currentLang);
    const toggleHandler = () => {
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        localStorage.setItem('nouraSweetLang', currentLang);
        applyLanguage(currentLang);
    };

    document.addEventListener('click', (e) => {
        if (e.target.closest('#langToggle') || e.target.closest('#langToggleMobile')) {
            toggleHandler();
        }
    });
}

/* ------------------- Music Toggle (Persistent) ------------------- */
function setupMusicToggle() {
    const musicBtn = document.getElementById('musicToggle');
    const backgroundMusic = document.getElementById('backgroundMusic');
    const musicIcon = musicBtn ? musicBtn.querySelector('i') : null;

    if (!backgroundMusic) return;

    // Restore state
    const isPlaying = localStorage.getItem('nouraSweetMusicState') === '1';
    const savedTime = parseFloat(localStorage.getItem('nouraSweetMusicTime') || '0');

    if (savedTime && !isNaN(savedTime)) {
        backgroundMusic.currentTime = savedTime;
    }

    const updateIcon = (playing) => {
        if (musicIcon) {
            musicIcon.className = playing ? 'bx bxs-music' : 'bx bx-music';
        }
    };

    // Attempt playback if it was playing
    if (isPlaying) {
        // We try to play. Browsers might block if no interaction, but since it's a click navigation, it usually carries over permission or we fail silently.
        const playPromise = backgroundMusic.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                updateIcon(true);
            }).catch(() => {
                // Auto-play blocked
                console.log('Autoplay blocked, waiting for user interaction');
                updateIcon(false);
                // We could set state to 0 here, or leave it and wait for user to click
            });
        }
    } else {
        updateIcon(false);
    }

    if (musicBtn) {
        musicBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (backgroundMusic.paused) {
                backgroundMusic.play().then(() => {
                    localStorage.setItem('nouraSweetMusicState', '1');
                    updateIcon(true);
                });
            } else {
                backgroundMusic.pause();
                localStorage.setItem('nouraSweetMusicState', '0');
                updateIcon(false);
            }
        });
    }

    // Persist time continuously or on unload
    // onbeforeunload is reliable for navigation
    window.addEventListener('beforeunload', () => {
        if (backgroundMusic) {
            localStorage.setItem('nouraSweetMusicTime', backgroundMusic.currentTime);
        }
    });
}

/* ------------------- Scroll Animations ------------------- */
function setupScrollAnimations() {
    const sections = document.querySelectorAll('.fade-in-section');
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px', threshold: 0.1 });
    sections.forEach(section => observer.observe(section));
}

/* ------------------- Data-Dependent Initializations ------------------- */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Setup Global Features
    setupThemeToggle();
    setupLangToggle();
    setupMusicToggle();
    setupScrollAnimations();
    if (typeof updateCartCount === 'function') updateCartCount();

    // 2. Page Specifics

    // Cart Page
    if (document.getElementById('cartItems') && typeof renderCart === 'function') {
        renderCart();
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);
        // handleCheckout from cart.js
    }

    // Products Page (or Index section)
    if (document.getElementById('productGrid') && typeof initProductsPageControls === 'function') {
        initProductsPageControls(); // Also renders banner
        renderProductsPage(); // from products.js
    }

    // Recipes Page
    if (document.getElementById('recipesGrid') && typeof renderRecipesPage === 'function') {
        renderRecipesPage();
    }

    // Custom Cake Page
    if (document.getElementById('customCakeForm') && typeof initCustomCakePage === 'function') {
        initCustomCakePage();
    }

    // URL Params Handler (e.g. ?product_id=1)
    const urlParams = new URLSearchParams(window.location.search);
    const pIdInfo = urlParams.get('product_id');
    if (pIdInfo && document.getElementById('productGrid') && typeof openProductDetailModal === 'function') {
        setTimeout(() => { openProductDetailModal(parseInt(pIdInfo)); }, 500);
    }

    // Check for Star Rating clicks (Reviews)
    const starsContainer = document.getElementById('starRatingInput');
    if (starsContainer) {
        const stars = starsContainer.querySelectorAll('i');
        stars.forEach(star => {
            star.addEventListener('click', function () {
                const val = this.getAttribute('data-value');
                const inp = document.getElementById('newReviewRating');
                if (inp) inp.value = val;
                stars.forEach(s => {
                    if (s.getAttribute('data-value') <= val) {
                        s.classList.remove('bx-star'); s.classList.add('bxs-star'); s.style.color = '#ffc107';
                    } else {
                        s.classList.remove('bxs-star'); s.classList.add('bx-star'); s.style.color = '';
                    }
                });
            });
        });
    }
});

/* ------------------- Reviews Logic ------------------- */
// Initialize empty if not exists
if (!localStorage.getItem('nouraSweetReviews')) {
    localStorage.setItem('nouraSweetReviews', JSON.stringify({}));
}

window.renderReviews = function (productId) {
    const list = document.getElementById('modalReviewsList');
    const avgEl = document.getElementById('modalAverageRating');
    const starsEl = document.getElementById('modalAverageStars');
    const countEl = document.getElementById('modalReviewCount');

    if (!list) return;

    const allReviews = JSON.parse(localStorage.getItem('nouraSweetReviews') || '{}');
    const productReviews = allReviews[productId] || [];

    // Calculate Average
    let total = 0;
    if (productReviews.length > 0) {
        productReviews.forEach(r => total += parseInt(r.rating));
        const avg = (total / productReviews.length).toFixed(1);
        if (avgEl) avgEl.textContent = avg;

        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.round(avg)) starsHtml += `<i class='bx bxs-star'></i>`;
            else starsHtml += `<i class='bx bx-star'></i>`;
        }
        if (starsEl) starsEl.innerHTML = starsHtml;
        if (countEl) countEl.textContent = productReviews.length;
    } else {
        if (avgEl) avgEl.textContent = '0.0';
        if (starsEl) starsEl.innerHTML = `<i class='bx bx-star'></i><i class='bx bx-star'></i><i class='bx bx-star'></i><i class='bx bx-star'></i><i class='bx bx-star'></i>`;
        if (countEl) countEl.textContent = '0';
    }

    // Render List
    list.innerHTML = '';
    if (productReviews.length === 0) {
        list.innerHTML = `<p class="text-muted text-center py-3" data-i18n="no_reviews">${currentLang === 'ar' ? 'لا توجد مراجعات بعد.' : 'No reviews yet.'}</p>`;
        return;
    }

    productReviews.reverse().forEach(r => {
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += (i <= r.rating) ? `<i class='bx bxs-star text-warning'></i>` : `<i class='bx bx-star text-warning'></i>`;
        }
        list.innerHTML += `
            <div class="mb-3 border-bottom pb-2">
                <div class="d-flex justify-content-between">
                    <strong>${r.name || (currentLang === 'ar' ? 'زائر' : 'Guest')}</strong>
                    <small class="text-muted">${r.date}</small>
                </div>
                <div>${starsHtml}</div>
                <p class="mb-0 small text-muted">${r.text}</p>
            </div>
        `;
    });
};

window.submitReview = function () {
    const ratingInput = document.getElementById('newReviewRating');
    const textInput = document.getElementById('newReviewText');

    // Check if currentProduct is available (global from products.js)
    if (!ratingInput || typeof currentProduct === 'undefined' || !currentProduct) return;

    const rating = parseInt(ratingInput.value);
    const text = textInput ? textInput.value.trim() : '';

    if (rating === 0) {
        alert(currentLang === 'ar' ? 'الرجاء اختيار تقييم بالنجوم' : 'Please select a star rating');
        return;
    }

    const newReview = {
        name: currentLang === 'ar' ? 'مستخدم' : 'User', // Could be improved with input
        rating: rating,
        text: text,
        date: new Date().toLocaleDateString()
    };

    const allReviews = JSON.parse(localStorage.getItem('nouraSweetReviews') || '{}');
    if (!allReviews[currentProduct.id]) {
        allReviews[currentProduct.id] = [];
    }
    allReviews[currentProduct.id].push(newReview);
    localStorage.setItem('nouraSweetReviews', JSON.stringify(allReviews));

    // Reset Form
    ratingInput.value = '0';
    if (textInput) textInput.value = '';
    const stars = document.querySelectorAll('#starRatingInput i');
    stars.forEach(s => {
        s.classList.remove('bxs-star');
        s.classList.add('bx-star');
        s.style.color = '';
    });

    // Refresh UI
    renderReviews(currentProduct.id);

    // Show Toast
    const toastEl = document.getElementById('liveToast');
    const toastBody = toastEl ? toastEl.querySelector('.toast-body') : null;
    if (toastBody) toastBody.textContent = (currentLang === 'ar' ? 'تم إضافة تقييمك بنجاح' : 'Review added successfully');

    if (toastEl) {
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
    }
};

/* ------------------- Hero Text Rotator ------------------- */
function setupHeroTextRotator() {
    const titleEl = document.querySelector('.hero-rotating-text');
    const subtextEl = document.querySelector('.hero-rotating-subtext');

    if (!titleEl || !subtextEl) return;

    const messages = [
        {
            ar: { title: "كيكات المناسبات بتصاميم حسب الطلب", sub: "اجعلي مناسبتك لا تُنسى" },
            en: { title: "Custom Occasion Cakes", sub: "Make your event unforgettable" }
        },
        {
            ar: { title: "أفخم أنواع الكوكيز والشوكولاتة البلجيكية", sub: "طعم يذوب في الفم" },
            en: { title: "Premium Cookies & Belgian Chocolate", sub: "Melt-in-your-mouth taste" }
        },
        {
            ar: { title: "الماكرون الفرنسي بنكهات موسمية مميزة", sub: "ألوان ونكهات تأسر الحواس" },
            en: { title: "French Macarons Seasonal Flavors", sub: "Colors and flavors that captivate" }
        }
    ];

    let currentIndex = 0;

    const updateText = () => {
        // Fade out
        const validLang = (typeof currentLang !== 'undefined') ? currentLang : 'ar';

        titleEl.style.opacity = '0';
        subtextEl.style.opacity = '0';

        setTimeout(() => {
            const msg = messages[currentIndex];
            titleEl.textContent = msg[validLang].title;
            subtextEl.textContent = msg[validLang].sub;

            // Fade in
            titleEl.style.opacity = '1';
            subtextEl.style.opacity = '1';

            currentIndex = (currentIndex + 1) % messages.length;
        }, 500); // Wait for fade out
    };

    // Initial set
    updateText();

    // Rotate every 5 seconds
    setInterval(updateText, 5000);
}

// Initialize Rotator if on homepage
document.addEventListener('DOMContentLoaded', () => {
    setupHeroTextRotator();
});
