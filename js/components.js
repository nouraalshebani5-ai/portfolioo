/* ========================================================= 
   ملف: components.js
   توليد الهيدر والفوتر ديناميكياً لتوحيد القوائم
   ========================================================= */

// Function to determine the base path for assets/links
function getBasePath() {
    // If we are in 'html' folder (e.g. /html/product.html), base path is ../
    // If we are in root (e.g. /index.html), base path is html/ for subpages, but for assets/js it depends on relative location.
    // Actually, for LINKS to other pages:
    // From Root: html/about.html
    // From Html: about.html

    // BUT we need a common base for "css/", "js/", "images/" which are in root.
    // If in html/, we need ../css/, ../js/, ../images/
    // If in root, we need css/, js/, images/

    return window.location.pathname.includes('/html/') ? '../' : '';
}

// Function to get the correct path for a page link
function getPageLink(pageName) {
    const isRoot = !window.location.pathname.includes('/html/');

    // Pages that are in the 'html' folder
    const htmlPages = ['product.html', 'custom-cake.html', 'recipes.html', 'about.html', 'contact.html', 'cart.html', 'checkout.html', 'thankyou.html', 'customize-box.html', 'occasions-sweets.html'];

    if (pageName === 'index.html') {
        return isRoot ? 'index.html' : '../index.html';
    }

    if (htmlPages.includes(pageName)) {
        return isRoot ? `html/${pageName}` : pageName;
    }

    // Default fallback
    return pageName;
}

function renderHeader() {
    // Try to find an existing header to populate, or create one if missing (though we expect <!-- injected --> or empty tag)
    // Actually, we usually want to inject BEFORE the main content if it doesn't exist.
    // But our HTML files have comments. The user removed <header>.
    // Best approach: Prepend to body if not present.

    let header = document.querySelector('header');
    if (!header) {
        header = document.createElement('header');
        header.className = 'custom-header sticky-top';
        document.body.prepend(header);
    }

    const basePath = getBasePath(); // for assets if needed, but here we use getPageLink

    // Calculate active state
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop();

    const isActive = (pageName) => {
        if (pageName === 'index.html') {
            return (currentPage === 'index.html' || currentPage === '') ? 'active' : '';
        }
        return currentPage === pageName ? 'active' : '';
    };

    header.innerHTML = `
        <nav class="navbar navbar-expand-lg navbar-light w-100 bg-transparent p-0">
            <div class="container py-3">
                <!-- Logo -->
                <a class="navbar-brand logo-text dancing-font fs-2" href="${getPageLink('index.html')}" data-i18n="logo_text" style="color: var(--color-primary) !important;">Noura Sweet</a>

                <!-- Mobile Toggle -->
                <div class="d-flex align-items-center order-lg-3">
                     <!-- Utilities (Music, Darkmode, Lang, Cart) -->
                    <button class="btn btn-sm ms-2 custom-btn-secondary d-none d-md-block" id="langToggle" data-i18n="switch_to_en">English</button>
                    <button class="btn btn-sm ms-2 custom-btn-secondary" id="darkModeToggle">
                        <i class='bx bx-moon'></i>
                    </button>
                    <button class="btn btn-sm ms-2 custom-btn-secondary" id="musicToggle">
                        <i class='bx bx-music'></i>
                    </button>
                    <a href="${getPageLink('cart.html')}" class="cart-icon-container ms-3">
                        <i class='bx bx-cart fs-3'></i>
                        <span class="badge rounded-pill bg-primary cart-count">0</span>
                    </a>
                    
                    <button class="navbar-toggler ms-3 border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
                        <i class='bx bx-menu fs-1'></i>
                    </button>
                </div>

                <!-- Nav Links -->
                <div class="collapse navbar-collapse justify-content-center order-lg-2" id="mainNav">
                    <ul class="navbar-nav mb-2 mb-lg-0">
                        <li class="nav-item"><a class="nav-link px-3 fw-bold ${isActive('index.html')}" href="${getPageLink('index.html')}" data-i18n="home">الرئيسية</a></li>
                        <li class="nav-item"><a class="nav-link px-3 fw-bold ${isActive('product.html')}" href="${getPageLink('product.html')}" data-i18n="products">المنتجات</a></li>
                        <li class="nav-item"><a class="nav-link px-3 fw-bold ${isActive('custom-cake.html')}" href="${getPageLink('custom-cake.html')}" data-i18n="custom_orders">طلبات خاصة</a></li>
                        <li class="nav-item"><a class="nav-link px-3 fw-bold ${isActive('recipes.html')}" href="${getPageLink('recipes.html')}" data-i18n="recipes">وصفاتنا</a></li>
                        <li class="nav-item"><a class="nav-link px-3 fw-bold ${isActive('about.html')}" href="${getPageLink('about.html')}" data-i18n="about">من نحن</a></li>
                        <li class="nav-item"><a class="nav-link px-3 fw-bold ${isActive('contact.html')}" href="${getPageLink('contact.html')}" data-i18n="contact">اتصل بنا</a></li>
                    </ul>
                </div>
            </div>
        </nav>
    `;


    // Also render Offcanvas since it is triggered by header button
    renderOffcanvas();
}

function renderOffcanvas() {
    let offcanvas = document.getElementById('offcanvasNav');
    if (!offcanvas) {
        offcanvas = document.createElement('div');
        offcanvas.className = 'offcanvas offcanvas-start';
        offcanvas.tabIndex = -1;
        offcanvas.id = 'offcanvasNav';
        offcanvas.setAttribute('aria-labelledby', 'offcanvasNavLabel');
        document.body.appendChild(offcanvas); // Append to body to ensure it works with Bootstrap
    }

    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop();
    const isActive = (pageName) => {
        if (pageName === 'index.html') {
            return (currentPage === 'index.html' || currentPage === '') ? 'active' : '';
        }
        return currentPage === pageName ? 'active' : '';
    };

    offcanvas.innerHTML = `
        <div class="offcanvas-header" style="border-bottom: 1px solid var(--color-hero-bg);">
            <h5 class="offcanvas-title logo-text dancing-font" id="offcanvasNavLabel" data-i18n="logo_text">Noura Sweet</h5>
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" style="filter: var(--close-button-filter);"></button>
        </div>
        <div class="offcanvas-body">
            <ul class="nav flex-column">
                <li class="nav-item"><a class="nav-link offcanvas-link ${isActive('index.html')}" href="${getPageLink('index.html')}" data-i18n="home">الرئيسية</a></li>
                <li class="nav-item"><a class="nav-link offcanvas-link ${isActive('product.html')}" href="${getPageLink('product.html')}" data-i18n="products">المنتجات</a></li>
                <li class="nav-item"><a class="nav-link offcanvas-link ${isActive('custom-cake.html')}" href="${getPageLink('custom-cake.html')}" data-i18n="custom_orders">طلبات خاصة</a></li>
                <li class="nav-item"><a class="nav-link offcanvas-link ${isActive('recipes.html')}" href="${getPageLink('recipes.html')}" data-i18n="recipes">وصفاتنا</a></li>
                <li class="nav-item"><a class="nav-link offcanvas-link ${isActive('about.html')}" href="${getPageLink('about.html')}" data-i18n="about">من نحن</a></li>
                <li class="nav-item"><a class="nav-link offcanvas-link ${isActive('contact.html')}" href="${getPageLink('contact.html')}" data-i18n="contact">اتصل بنا</a></li>
                <li class="nav-item mt-3"><button class="btn custom-btn-secondary w-100" id="langToggleMobile" data-i18n="switch_to_en">English</button></li>
            </ul>
        </div>
    `;
}

function renderFooter() {
    let footer = document.querySelector('footer');
    if (!footer) {
        footer = document.createElement('footer');
        footer.className = 'custom-footer py-4 mt-5';
        document.body.appendChild(footer);
    }

    footer.innerHTML = `
        <div class="container text-center">
            <div class="social-icons mb-3">
                <a href="https://twitter.com/nouraSweet" class="social-icon-circle"><i class='bx bxl-twitter'></i></a>
                <a href="https://wa.me/xxxxxxxxxxx" class="social-icon-circle"><i class='bx bxl-whatsapp'></i></a>
                <a href="https://instagram.com/nouraSweet" class="social-icon-circle"><i class='bx bxl-instagram-alt'></i></a>
                <a href="https://facebook.com/nouraSweet" class="social-icon-circle"><i class='bx bxl-facebook'></i></a>
            </div>
            <p data-i18n="footer_rights">&copy; 2025 Noura Sweet. جميع الحقوق محفوظة.</p>
        </div>
    `;
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
});
