let currentRecipe = null;

        async function loadRecipe() {
            const urlParams = new URLSearchParams(window.location.search);
            const recipeId = urlParams.get('id');

            if (!recipeId) {
                showError('No recipe ID provided');
                return;
            }

            try {
                const response = await fetch('/api/favorites');
                const favorites = await response.json();
                
                if (!response.ok) {
                    throw new Error('Failed to fetch recipe');
                }

                currentRecipe = favorites.find(recipe => recipe.id == recipeId);
                
                if (!currentRecipe) {
                    showError('Recipe not found in favorites');
                    return;
                }

                displayUpdateForm();
                
            } catch (error) {
                console.error('Error loading recipe:', error);
                showError('Failed to load recipe details');
            }
        }

        function displayUpdateForm() {
            const content = document.getElementById('content');
            
            // Parse ingredients if it's stored as JSON string
            let ingredients = [];
            if (currentRecipe.ingredients) {
                try {
                    ingredients = typeof currentRecipe.ingredients === 'string' 
                        ? JSON.parse(currentRecipe.ingredients) 
                        : currentRecipe.ingredients;
                } catch (e) {
                    console.error('Error parsing ingredients:', e);
                    ingredients = [];
                }
            }

            content.innerHTML = `
                <div class="form-container">
                    <form id="updateForm">
                        <div class="form-group">
                            <label for="title">Recipe Title *</label>
                            <input type="text" id="title" name="title" required value="${currentRecipe.title || ''}">
                        </div>
                        
                        <div class="form-group">
                            <label for="image">Image URL</label>
                            <input type="url" id="image" name="image" placeholder="https://example.com/image.jpg" value="${currentRecipe.image || ''}">
                        </div>
                        
                        <div class="form-group">
                            <label for="instructions">Instructions</label>
                            <textarea id="instructions" name="instructions" placeholder="Enter detailed cooking instructions...">${currentRecipe.instructions || ''}</textarea>
                        </div>
                        
                        <div class="form-group">
                            <label for="ingredients">Ingredients (one per line)</label>
                            <textarea id="ingredients" name="ingredients" placeholder="1 cup flour&#10;2 eggs&#10;1/2 cup milk&#10;1 tsp vanilla extract">${Array.isArray(ingredients) ? ingredients.join('\n') : ''}</textarea>
                        </div>
                        
                        <div class="form-group">
                            <label for="readyin">Ready in (minutes)</label>
                            <input type="number" id="readyin" name="readyin" min="1" max="1440" placeholder="30" value="${currentRecipe.readyin || ''}">
                        </div>

                        <div class="form-actions">
                            <button type="submit" class="btn btn-success">💾 Update Recipe</button>
                            <button type="button" class="btn btn-secondary" onclick="previewRecipe()">👁️ Preview</button>
                            <a href="/favorites" class="btn btn-secondary">❌ Cancel</a>
                        </div>
                    </form>

                    <div id="preview" class="recipe-preview" style="display: none;">
                        <h3>Recipe Preview</h3>
                        <div id="preview-content"></div>
                    </div>
                </div>
            `;

            // Add event listener for form submission
            document.getElementById('updateForm').addEventListener('submit', updateRecipe);
        }

        async function updateRecipe(event) {
            event.preventDefault();
            
            const formData = new FormData(event.target);
            const recipeData = {
                title: formData.get('title'),
                image: formData.get('image') || '',
                instructions: formData.get('instructions') || '',
                ingredients: formData.get('ingredients').split('\n').filter(ing => ing.trim()),
                readyin: parseInt(formData.get('readyin')) || 0
            };

            // Show loading state
            const submitBtn = event.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = '⏳ Updating...';
            submitBtn.disabled = true;

            try {
                const response = await fetch(`/api/favorites/${currentRecipe.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(recipeData)
                });

                if (response.ok) {
                    showSuccess('Recipe updated successfully! Redirecting...');
                    setTimeout(() => {
                        window.location.href = '/favorites';
                    }, 2000);
                } else {
                    const data = await response.json();
                    showError(data.error || 'Failed to update recipe');
                }
            } catch (error) {
                console.error('Error updating recipe:', error);
                showError('Error updating recipe. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        }

        function previewRecipe() {
            const preview = document.getElementById('preview');
            const previewContent = document.getElementById('preview-content');
            
            const title = document.getElementById('title').value || 'Untitled Recipe';
            const image = document.getElementById('image').value;
            const instructions = document.getElementById('instructions').value;
            const ingredientsText = document.getElementById('ingredients').value;
            const readyin = document.getElementById('readyin').value;

            const ingredients = ingredientsText.split('\n').filter(ing => ing.trim());

            previewContent.innerHTML = `
                <h4>${title}</h4>
                ${image ? `<img src="${image}" alt="${title}" onerror="this.style.display='none'">` : ''}
                ${readyin ? `<p><strong>⏱️ Ready in:</strong> ${readyin} minutes</p>` : ''}
                ${ingredients.length > 0 ? `
                    <div>
                        <strong>🥄 Ingredients:</strong>
                        <ul class="ingredient-list">
                            ${ingredients.map(ing => `<li>${ing}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                ${instructions ? `<div><strong>📝 Instructions:</strong><p>${instructions}</p></div>` : ''}
            `;

            preview.style.display = 'block';
            preview.scrollIntoView({ behavior: 'smooth' });
        }

        function showError(message) {
            const content = document.getElementById('content');
            content.innerHTML = `
                <div class="error">
                    <h3>❌ Error</h3>
                    <p>${message}</p>
                    <a href="/favorites" class="btn btn-primary" style="margin-top: 15px;">⬅️ Back to Favorites</a>
                </div>
            `;
        }

        function showSuccess(message) {
            const existingSuccess = document.querySelector('.success');
            if (existingSuccess) {
                existingSuccess.remove();
            }

            const successDiv = document.createElement('div');
            successDiv.className = 'success';
            successDiv.innerHTML = `<h3>✅ Success</h3><p>${message}</p>`;
            
            document.querySelector('.form-container').insertBefore(successDiv, document.querySelector('.form-container').firstChild);
            successDiv.scrollIntoView({ behavior: 'smooth' });
        }

        // Load recipe when page loads
        loadRecipe();