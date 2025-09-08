async function loadFavorites() {
    const favoritesList = document.getElementById('favorites-list');
    
    try {
        const response = await fetch('/api/favorites');
        const favorites = await response.json();
        
        if (!response.ok) {
            throw new Error('Failed to fetch favorites');
        }
        
        if (favorites.length === 0) {
            favoritesList.innerHTML = `
                <div class="empty-state">
                    <h3>No favorite recipes yet! 🍽️</h3>
                    <p>Start exploring and save recipes you love.</p>
                    <a href="/" class="btn btn-primary" style="margin-top: 20px;">Explore Recipes</a>
                </div>
            `;
            return;
        }
        
        favoritesList.innerHTML = '';
        
        favorites.forEach(recipe => {
            const div = document.createElement('div');
            div.classList.add('favorite-item');
            
            // Parse ingredients if it's stored as JSON string
            let ingredientsHtml = '';
            if (recipe.ingredients) {
                try {
                    const ingredients = typeof recipe.ingredients === 'string' 
                        ? JSON.parse(recipe.ingredients) 
                        : recipe.ingredients;
                    
                    if (Array.isArray(ingredients) && ingredients.length > 0) {
                        ingredientsHtml = `
                            <div class="ingredients">
                                <h4>Ingredients:</h4>
                                <ul>
                                    ${ingredients.map(ing => `<li>${ing}</li>`).join('')}
                                </ul>
                            </div>
                        `;
                    }
                } catch (e) {
                    console.error('Error parsing ingredients:', e);
                }
            }
            
            div.innerHTML = `
                <h2>${recipe.title}</h2>
                ${recipe.image ? `<img src="${recipe.image}" alt="${recipe.title}" onerror="this.style.display='none'" />` : ''}
                ${recipe.instructions ? `<div class="instructions"><h4>Instructions:</h4><p>${recipe.instructions}</p></div>` : ''}
                ${ingredientsHtml}
                ${recipe.readyin && recipe.readyin > 0 ? `<p class="ready-time">⏱️ Ready in: ${recipe.readyin} minutes</p>` : ''}
                <div class="actions">
                    <button onclick="window.open('/recipes/${recipe.id}', '_blank')" class="btn btn-primary">
                        👁️ View Details
                    </button>
                    <a href="/update-recipe?id=${recipe.id}" class="btn btn-warning">
                        ✏️ Update
                    </a>
                    <button class="btn btn-danger" onclick="removeFavorite(${recipe.id})">
                        🗑️ Remove
                    </button>
                </div>
            `;
            favoritesList.appendChild(div);
        });
        
    } catch (error) {
        console.error('Error loading favorites:', error);
        favoritesList.innerHTML = `
            <div class="error">
                <h3>Error loading favorites</h3>
                <p>Please try again later.</p>
                <button onclick="loadFavorites()" class="btn btn-primary" style="margin-top: 10px;">Retry</button>
            </div>
        `;
    }
}

async function removeFavorite(recipeId) {
    if (!confirm('Are you sure you want to remove this recipe from favorites?')) {
        return;
    }

    try {
        const response = await fetch(`/api/favorites/${recipeId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Recipe removed from favorites!');
            loadFavorites(); // Reload the list
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to remove recipe from favorites');
        }
    } catch (error) {
        console.error('Error removing favorite:', error);
        alert('Error removing recipe from favorites');
    }
}

// Load favorites when page loads
loadFavorites();