// Favorites functionality
function saveToFavorites(recipe) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    // Check if already saved
    const exists = favorites.find(fav => fav.id === recipe.id);
    if (!exists) {
        favorites.push(recipe);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('Recipe saved to favorites!');
    } else {
        alert('Recipe already in favorites!');
    }
}

function removeFromFavorites(recipeId) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    favorites = favorites.filter(fav => fav.id !== recipeId);
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function isInFavorites(recipeId) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favorites.some(fav => fav.id === recipeId);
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
                    
                    <button class="save-btn ${isInFavorites(recipe.id) ? 'saved' : ''}" 
                            onclick="saveRandomRecipe(${recipe.id})"
                            style="padding: 10px 20px; font-size: 14px;">
                        ${isInFavorites(recipe.id) ? 'Saved ✓' : 'Save to Favorites'}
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
                servings: recipe.servings || 0
            };
            
            randomRecipesDiv.appendChild(div);
        }

    } catch (error) {
        console.error('Error fetching random recipe:', error);
        randomRecipesDiv.innerHTML = '<p>Failed to load random recipe.</p>';
    }
}

function saveRandomRecipe(recipeId) {
    const recipeDiv = document.querySelector('.random-recipe');
    const recipe = recipeDiv.recipeData;
    
    saveToFavorites(recipe);
    
    // Update button
    const button = recipeDiv.querySelector('.save-btn');
    button.textContent = 'Saved ✓';
    button.classList.add('saved');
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
        
        recipes.forEach((item, index) => {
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
                    
                    <button class="save-btn ${isInFavorites(item.id) ? 'saved' : ''}" 
                            onclick="saveFlavorItem(${index})"
                            style="font-size: 14px;">
                        ${isInFavorites(item.id) ? 'Saved ✓' : 'Save to Favorites'}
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
        });

    } catch (error) {
        console.error('Error fetching flavor data:', error);
        flavorTable.innerHTML = '<p>Failed to load data.</p>';
    }
}

function saveFlavorItem(index) {
    const recipeDiv = document.querySelectorAll('.flavor-item')[index];
    const recipe = recipeDiv.recipeData;
    
    saveToFavorites(recipe);
    
    // Update button
    const button = recipeDiv.querySelector('.save-btn');
    button.textContent = 'Saved ✓';
    button.classList.add('saved');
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

        data.forEach((recipe, index) => {
            const recipeId = recipe.id || Date.now() + index;
            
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
                    
                    <button class="save-btn ${isInFavorites(recipeId) ? 'saved' : ''}" 
                            onclick="saveSearchRecipe(${index})"
                            style="font-size: 14px;">
                        ${isInFavorites(recipeId) ? 'Saved ✓' : 'Save to Favorites'}
                    </button>
                </div>
            `;
            
            // Store recipe data
            div.recipeData = {
                id: recipeId,
                title: recipe.title,
                image: recipe.image || '',
                usedIngredients: recipe.usedIngredients,
                missedIngredients: recipe.missedIngredients
            };
            
            searchResults.appendChild(div);
        });

    } catch (error) {
        console.error('Error searching recipes:', error);
        searchResults.innerHTML = '<p>Failed to search recipes.</p>';
    }
}

function saveSearchRecipe(index) {
    const recipeDiv = document.querySelectorAll('.recipe-item')[index];
    const recipe = recipeDiv.recipeData;
    
    saveToFavorites(recipe);
    
    // Update button
    const button = recipeDiv.querySelector('.save-btn');
    button.textContent = 'Saved ✓';
    button.classList.add('saved');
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