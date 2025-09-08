async function saveToFavorites(recipe) {
    try {
        const response = await fetch('/api/favorites', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: recipe.id,
                title: recipe.title,
                image: recipe.image || '',
                instructions: recipe.instructions || '',
                ingredients: recipe.ingredients || recipe.usedIngredients || [],
                readyin: recipe.readyInMinutes || 0
            })
        });

        const data = await response.json();
        
        if (response.ok) {
            alert('Recipe saved to favorites!');
            return true;
        } else {
            alert(data.error || 'Failed to save recipe');
            return false;
        }
    } catch (error) {
        console.error('Error saving to favorites:', error);
        alert('Error saving to favorites');
        return false;
    }
}

async function removeFromFavorites(recipeId) {
    try {
        const response = await fetch(`/api/favorites/${recipeId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            return true;
        } else {
            const data = await response.json();
            console.error('Error removing from favorites:', data.error);
            return false;
        }
    } catch (error) {
        console.error('Error removing from favorites:', error);
        return false;
    }
}

async function isInFavorites(recipeId) {
    try {
        const response = await fetch(`/api/favorites/check/${recipeId}`);
        const data = await response.json();
        return data.isInFavorites;
    } catch (error) {
        console.error('Error checking favorites:', error);
        return false;
    }
}

// Random Recipes Page
const randomRecipesDiv = document.getElementById('random-recipes');

async function getRandomRecipe() {
    if (!randomRecipesDiv) return;
    
    try {
        const response = await fetch('/recipes/Random/api/data');
        const data = await response.json();

        randomRecipesDiv.innerHTML = '';

        if (data && data.recipes && data.recipes.length > 0) {
            const recipe = data.recipes[0];
            
            // Check if already in favorites
            const inFavorites = await isInFavorites(recipe.id);
            
            const div = document.createElement('div');
            div.classList.add('random-recipe');
            div.innerHTML = `
                <h2>🎲 ${recipe.title}</h2>
                ${recipe.image ? `<img src="${recipe.image}" alt="${recipe.title}" />` : ''}
                
                <div class="ingredients-list">
                    <h3>Ingredients:</h3>
                    <ul>
                        ${recipe.extendedIngredients ? recipe.extendedIngredients.map(ing => `<li>${ing.original}</li>`).join('') : '<li>No ingredients available</li>'}
                    </ul>
                </div>
                
                <div class="instructions">
                    <h3>Instructions:</h3>
                    <p>${recipe.instructions || 'No instructions available'}</p>
                </div>
                
                <p><strong>Ready in:</strong> ${recipe.readyInMinutes || 'N/A'} minutes</p>
                <p><strong>Servings:</strong> ${recipe.servings || 'N/A'}</p>
                
                <div style="margin-top: 15px;">
                    <button onclick="window.open('/recipes/${recipe.id}', '_blank')" 
                            style="background: #3498db; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px; font-size: 14px;">
                        View Details
                    </button>
                    
                    <button class="save-btn ${inFavorites ? 'saved' : ''}" 
                            onclick="saveRandomRecipe(${recipe.id})"
                            style="padding: 10px 20px; font-size: 14px;">
                        ${inFavorites ? 'Saved ✓' : 'Save to Favorites'}
                    </button>
                </div>
            `;
            
            // Store recipe data
            div.recipeData = {
                id: recipe.id,
                title: recipe.title,
                image: recipe.image || '',
                instructions: recipe.instructions || '',
                readyInMinutes: recipe.readyInMinutes || 0,
                servings: recipe.servings || 0,
                ingredients: recipe.extendedIngredients ? recipe.extendedIngredients.map(ing => ing.original) : []
            };
            
            randomRecipesDiv.appendChild(div);
        }

    } catch (error) {
        console.error('Error fetching random recipe:', error);
        randomRecipesDiv.innerHTML = '<p>Failed to load random recipe.</p>';
    }
}

async function saveRandomRecipe(recipeId) {
    const recipeDiv = document.querySelector('.random-recipe');
    const recipe = recipeDiv.recipeData;
    
    const success = await saveToFavorites(recipe);
    
    if (success) {
        // Update button
        const button = recipeDiv.querySelector('.save-btn');
        button.textContent = 'Saved ✓';
        button.classList.add('saved');
    }
}

// Home Page (Flavor Table)
const flavorTable = document.getElementById('flavor-table');

async function fetchFlavorData() {
    if (!flavorTable) return;
    
    try {
        const response = await fetch('/home/api/products'); 
        const data = await response.json();

        flavorTable.innerHTML = '';
        const recipes = data.results || [];
        
        for (let i = 0; i < recipes.length; i++) {
            const item = recipes[i];
            
            // Check if already in favorites
            const inFavorites = await isInFavorites(item.id);
            
            const div = document.createElement('div');
            div.classList.add('flavor-item');
            div.innerHTML = `
                <h2>${item.title}</h2>
                <p>ID: ${item.id}</p>
                ${item.image ? `<img src="${item.image}" alt="${item.title}" />` : ''}
                
                <div style="margin-top: 15px;">
                    <button onclick="window.open('/recipes/${item.id}', '_blank')" 
                            style="background: #3498db; color: white; padding: 8px 15px; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px; font-size: 14px;">
                        View Details
                    </button>
                    
                    <button class="save-btn ${inFavorites ? 'saved' : ''}" 
                            onclick="saveFlavorItem(${i})"
                            style="font-size: 14px;">
                        ${inFavorites ? 'Saved ✓' : 'Save to Favorites'}
                    </button>
                </div>
            `;
            
            // Store recipe data
            div.recipeData = {
                id: item.id,
                title: item.title,
                image: item.image || ''
            };
            
            flavorTable.appendChild(div);
        }

    } catch (error) {
        console.error('Error fetching flavor data:', error);
        flavorTable.innerHTML = '<p>Failed to load data.</p>';
    }
}

async function saveFlavorItem(index) {
    const recipeDiv = document.querySelectorAll('.flavor-item')[index];
    const recipe = recipeDiv.recipeData;
    
    const success = await saveToFavorites(recipe);
    
    if (success) {
        // Update button
        const button = recipeDiv.querySelector('.save-btn');
        button.textContent = 'Saved ✓';
        button.classList.add('saved');
    }
}

// Search Page
const searchResults = document.getElementById('search-results');

async function searchRecipes() {
    const ingredientsInput = document.getElementById('ingredients-input');
    
    if (!ingredientsInput || !searchResults) return;
    
    const ingredients = ingredientsInput.value.trim();
    
    if (!ingredients) {
        alert('Please enter some ingredients');
        return;
    }

    try {
        const response = await fetch(`/recipes/search/api/ingredients?ingredients=${encodeURIComponent(ingredients)}&number=5`);
        const data = await response.json();

        searchResults.innerHTML = '';

        if (data.length === 0) {
            searchResults.innerHTML = '<p>No recipes found with those ingredients.</p>';
            return;
        }

        for (let i = 0; i < data.length; i++) {
            const recipe = data[i];
            const recipeId = recipe.id || Date.now() + i;
            
            // Check if already in favorites
            const inFavorites = await isInFavorites(recipeId);
            
            const div = document.createElement('div');
            div.classList.add('recipe-item');
            div.innerHTML = `
                <h2>${recipe.title}</h2>
                ${recipe.image ? `<img src="${recipe.image}" alt="${recipe.title}" />` : ''}
                
                <div class="ingredients">
                    <h3>Used Ingredients:</h3>
                    <ul class="used">
                        ${recipe.usedIngredients.map(ing => `<li>${ing}</li>`).join('')}
                    </ul>
                    
                    <h3>Missing Ingredients:</h3>
                    <ul class="missed">
                        ${recipe.missedIngredients.map(ing => `<li>${ing}</li>`).join('')}
                    </ul>
                </div>
                
                <div style="margin-top: 15px;">
                    <button onclick="window.open('/recipes/${recipeId}', '_blank')" 
                            style="background: #3498db; color: white; padding: 8px 15px; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px; font-size: 14px;">
                        View Details
                    </button>
                    
                    <button class="save-btn ${inFavorites ? 'saved' : ''}" 
                            onclick="saveSearchRecipe(${i})"
                            style="font-size: 14px;">
                        ${inFavorites ? 'Saved ✓' : 'Save to Favorites'}
                    </button>
                </div>
            `;
            
            // Store recipe data
            div.recipeData = {
                id: recipeId,
                title: recipe.title,
                image: recipe.image || '',
                usedIngredients: recipe.usedIngredients,
                missedIngredients: recipe.missedIngredients,
                ingredients: [...recipe.usedIngredients, ...recipe.missedIngredients]
            };
            
            searchResults.appendChild(div);
        }

    } catch (error) {
        console.error('Error searching recipes:', error);
        searchResults.innerHTML = '<p>Failed to search recipes.</p>';
    }
}

async function saveSearchRecipe(index) {
    const recipeDiv = document.querySelectorAll('.recipe-item')[index];
    const recipe = recipeDiv.recipeData;
    
    const success = await saveToFavorites(recipe);
    
    if (success) {
        // Update button
        const button = recipeDiv.querySelector('.save-btn');
        button.textContent = 'Saved ✓';
        button.classList.add('saved');
    }
}

// Event listeners and initialization
const ingredientsInput = document.getElementById('ingredients-input');
if (ingredientsInput) {
    ingredientsInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchRecipes();
        }
    });
}

// Call appropriate functions based on page
if (flavorTable) fetchFlavorData();
if (randomRecipesDiv) getRandomRecipe();