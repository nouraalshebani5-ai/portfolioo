/* ========================================================= 
   ملف: recipes.js
   إدارة عرض الوصفات
   ========================================================= */

window.renderRecipesPage = function () {
    const grid = document.getElementById('recipesGrid');
    if (!grid) return;

    let html = '';
    // recipes defined in data.js
    if (typeof recipes === 'undefined') return;

    const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    recipes.forEach(r => {
        const title = isAr ? r.title_ar : r.title_en;
        html += `
            <div class="col">
                <div class="card recipe-card h-100 shadow-sm" onclick="openRecipeModal(${r.id})">
                    <img src="${getAssetUrl(r.image)}" class="recipe-img" alt="${title}">
                    <div class="card-body recipe-body">
                        <h5 class="recipe-title">${title}</h5>
                        <p class="card-text text-muted small">${isAr ? 'اضغط لعرض الوصفة الكاملة...' : 'Click to view full recipe...'}</p>
                        <button class="btn btn-sm btn-outline-secondary w-100 mt-2">${isAr ? 'عرض التفاصيل' : 'View Details'}</button>
                    </div>
                </div>
            </div>
        `;
    });
    grid.innerHTML = html;
}

window.openRecipeModal = function (recipeId) {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');

    document.getElementById('modalRecipeTitle').textContent = isAr ? recipe.title_ar : recipe.title_en;
    document.getElementById('modalRecipeImage').src = getAssetUrl(recipe.image);

    // Ingredients
    const ingList = document.getElementById('modalRecipeIngredients');
    const ingredients = isAr ? recipe.ingredients_ar : recipe.ingredients_en;
    ingList.innerHTML = ingredients.map(i => `<li class="list-group-item"><i class='bx bx-check-circle me-2 text-success'></i> ${i}</li>`).join('');

    // Steps
    const stepsDiv = document.getElementById('modalRecipeSteps');
    const steps = isAr ? recipe.steps_ar : recipe.steps_en;
    stepsDiv.innerHTML = steps.map((s, i) => `
        <div class="d-flex mb-3">
            <div class="me-3">
                <span class="badge bg-primary rounded-circle p-2" style="width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;">${i + 1}</span>
            </div>
            <div><p class="mb-0">${s}</p></div>
        </div>
    `).join('');

    // Button
    const btn = document.getElementById('modalRecipeProductBtn');
    btn.onclick = () => {
        // Navigate to product page with ID
        // Check if we are in html/ subfolder via window location?
        // Actually product.html is in html/ so we want to go to product.html
        // And if we are in index.html (not recipes.html but recipes section? No recipes page is recipes.html)
        // recipes.html is in html/. product.html is in html/. So simple link.
        // But if we restructured, we are likely in html/recipes.html -> html/product.html
        window.location.href = `product.html?product_id=${recipe.relatedProductId}`;
    };

    const modal = new bootstrap.Modal(document.getElementById('recipeDetailModal'));
    modal.show();
}
