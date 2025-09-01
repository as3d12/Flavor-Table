// Get recipe ID from URL
function getRecipeIdFromUrl() {
    const path = window.location.pathname;
    const parts = path.split('/');
    return parts[parts.length - 1];
}

// Load recipe details
async function loadRecipeDetails() {
    const recipeId = getRecipeIdFromUrl();
    const container = document.getElementById('recipe-details');

    try {
        const response = await fetch(`/recipes/${recipeId}/information`);
        const recipe = await response.json();

        container.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.title}" class="recipe-image" />
            
            <h1 class="recipe-title">${recipe.title}</h1>
            
            <div class="recipe-meta">
                <div class="meta-item">
                    <div class="meta-value">⏱️ ${recipe.readyInMinutes || 'N/A'}</div>
                    <div>Minutes</div>
                </div>
                <div class="meta-item">
                    <div class="meta-value">🍽️ ${recipe.servings || 'N/A'}</div>
                    <div>Servings</div>
                </div>
            </div>

            ${recipe.summary ? `
                <div class="summary">
                    <h3>📋 Summary</h3>
                    <div>${recipe.summary}</div>
                </div>
            ` : ''}

            <div class="ingredients">
                <h3>🥘 Ingredients</h3>
                <ul>
                    ${recipe.extendedIngredients && recipe.extendedIngredients.length > 0 
                        ? recipe.extendedIngredients.map(ing => `<li>• ${ing.original}</li>`).join('')
                        : '<li>No ingredients available</li>'
                    }
                </ul>
            </div>

            ${recipe.instructions ? `
                <div class="instructions">
                    <h3>👩‍🍳 Instructions</h3>
                    <div>${recipe.instructions}</div>
                </div>
            ` : ''}

            <button class="save-btn ${isInFavorites(recipe.id) ? 'saved' : ''}" 
                    onclick="saveRecipeToFavorites()">
                ${isInFavorites(recipe.id) ? 'Saved ✓' : 'Save to Favorites'}
            </button>
        `;

        // Store recipe data globally for saving
        window.currentRecipe = recipe;

    } catch (error) {
        console.error('Error loading recipe details:', error);
        container.innerHTML = `
            <div class="error">
                Failed to load recipe details. Please try again.
            </div>
        `;
    }
}

// Favorites functionality
function saveToFavorites(recipe) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    const exists = favorites.find(fav => fav.id === recipe.id);
    if (!exists) {
        favorites.push(recipe);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('Recipe saved to favorites!');
        return true;
    } else {
        alert('Recipe already in favorites!');
        return false;
    }
}

function isInFavorites(recipeId) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favorites.some(fav => fav.id === recipeId);
}

function saveRecipeToFavorites() {
    if (window.currentRecipe) {
        const saved = saveToFavorites(window.currentRecipe);
        if (saved) {
            const button = document.querySelector('.save-btn');
            button.textContent = 'Saved ✓';
            button.classList.add('saved');
        }
    }
}

// Load recipe when page loads
loadRecipeDetails();