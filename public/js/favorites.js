function loadFavorites() {
    const favoritesList = document.getElementById('favorites-list');
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

    if (favorites.length === 0) {
        favoritesList.innerHTML = '<p>No favorite recipes saved yet.</p>';
        return;
    }

    favoritesList.innerHTML = '';
    favorites.forEach(recipe => {
        const div = document.createElement('div');
        div.classList.add('favorite-item');
        div.innerHTML = `
                    <h2>${recipe.title}</h2>
                    ${recipe.image ? `<img src="${recipe.image}" alt="${recipe.title}" />` : ''}
                    ${recipe.instructions ? `<p><strong>Instructions:</strong> ${recipe.instructions}</p>` : ''}
                    ${recipe.readyInMinutes ? `<p><strong>Ready in:</strong> ${recipe.readyInMinutes} minutes</p>` : ''}
                    
                    <button class="remove-btn" onclick="removeFavorite(${recipe.id})">Remove</button>
                `;
        favoritesList.appendChild(div);
    });
}

function removeFavorite(recipeId) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    favorites = favorites.filter(fav => fav.id !== recipeId);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    loadFavorites(); // Reload the list
}

loadFavorites();