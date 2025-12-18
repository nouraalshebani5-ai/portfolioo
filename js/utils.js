/* ========================================================= 
   ملف: utils.js
   وظائف مساعدة عامة للتطبيق
   ========================================================= */

/**
 * وظيفة لتحديد مسار جلب الملفات (الصور، الفيديو، الصوت) بشكل صحيح
 * بناءً على مكان الصفحة الحالية (في الجذر أو في مجلد html)
 */
window.getAssetUrl = function (path) {
    if (!path) return '';

    // إذا كان المسار يبدأ بـ http أو https أو data:، نرجعه كما هو
    if (path.startsWith('http') || path.startsWith('data:')) {
        return path;
    }

    // التحقق مما إذا كنا في مجلد html
    const isHtmlSubfolder = window.location.pathname.includes('/html/') || window.location.pathname.includes('\\html\\');

    // تصحيح المسار إذا كان يحتوي على بادئات مكررة أو خاطئة
    let cleanPath = path;

    // إذا كان المسار يبدأ بـ ../ نتركه للمتصفح إلا إذا أردنا تحكم أدق
    if (cleanPath.startsWith('../')) {
        return cleanPath;
    }

    // إذا كنا في مجلد فرعي، نحتاج للرجوع للخلف للوصول لمجلد images في الجذر
    if (isHtmlSubfolder) {
        return '../' + cleanPath;
    }

    return cleanPath;
};

/**
 * وظيفة لإظهار التنبيهات (Toasts)
 */
window.showToast = function (message) {
    const toastEl = document.getElementById('liveToast');
    if (!toastEl) return;

    const toastBody = toastEl.querySelector('.toast-body');
    if (toastBody) toastBody.textContent = message;

    const toast = new bootstrap.Toast(toastEl);
    toast.show();
};

/**
 * وظيفة لتحديد مفتاح التصنيف (للاستخدام في الفلترة أو التخفيضات)
 */
window.getCategoryKey = function (product) {
    if (!product) return '';
    const catAr = String(product.category_ar || '').toLowerCase();
    const catEn = String(product.category_en || '').toLowerCase();

    if (catAr.includes('شرقية') || catEn.includes('eastern')) return 'eastern sweets';
    if (catAr.includes('كيك') || catEn.includes('cake')) return 'cake';
    if (catAr.includes('كوكيز') || catEn.includes('cookie')) return 'cookie';
    if (catAr.includes('تارت') || catEn.includes('tart')) return 'tart';
    if (catAr.includes('ماكرون') || catEn.includes('macaron')) return 'macaron';
    if (catAr.includes('كب كيك') || catEn.includes('cupcake')) return 'cupcakes';

    return catEn || catAr;
};
