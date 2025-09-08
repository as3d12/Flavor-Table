const express = require('express');
const axios = require('axios');
const path = require('path');
const router = express.Router();

// Favorites API routes
router.get('/api/favorites', async (req, res) => {
  try {
    const pool = req.app.locals.pool;
    const result = await pool.query('SELECT * FROM recipes ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

router.post('/api/favorites', async (req, res) => {
  const { id, title, image, instructions, ingredients, readyin } = req.body;
  
  try {
    const pool = req.app.locals.pool;
    // Check if recipe already exists
    const existingRecipe = await pool.query('SELECT id FROM recipes WHERE id = $1', [id]);
    
    if (existingRecipe.rows.length > 0) {
      return res.status(400).json({ error: 'Recipe already in favorites' });
    }

    // Insert new favorite recipe
    const result = await pool.query(
      'INSERT INTO recipes (id, title, image, instructions, ingredients, readyin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [id, title, image || '', instructions || '', JSON.stringify(ingredients || []), readyin || 0]
    );
    
    res.json({ message: 'Recipe added to favorites', recipe: result.rows[0] });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({ error: 'Failed to add to favorites' });
  }
});

router.delete('/api/favorites/:id', async (req, res) => {
  const recipeId = req.params.id;
  
  try {
    const pool = req.app.locals.pool;
    const result = await pool.query('DELETE FROM recipes WHERE id = $1 RETURNING *', [recipeId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recipe not found in favorites' });
    }
    
    res.json({ message: 'Recipe removed from favorites' });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({ error: 'Failed to remove from favorites' });
  }
});

router.get('/api/favorites/check/:id', async (req, res) => {
  const recipeId = req.params.id;
  
  try {
    const pool = req.app.locals.pool;
    const result = await pool.query('SELECT id FROM recipes WHERE id = $1', [recipeId]);
    res.json({ isInFavorites: result.rows.length > 0 });
  } catch (error) {
    console.error('Error checking favorites:', error);
    res.status(500).json({ error: 'Failed to check favorites' });
  }
});

router.put('/api/favorites/:id', async (req, res) => {
  const recipeId = req.params.id;
  const { title, image, instructions, ingredients, readyin } = req.body;
  
  try {
    const pool = req.app.locals.pool;
    const result = await pool.query(
      'UPDATE recipes SET title = $1, image = $2, instructions = $3, ingredients = $4, readyin = $5 WHERE id = $6 RETURNING *',
      [title, image || '', instructions || '', JSON.stringify(ingredients || []), readyin || 0, recipeId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recipe not found in favorites' });
    }
    
    res.json({ message: 'Recipe updated successfully', recipe: result.rows[0] });
  } catch (error) {
    console.error('Error updating favorite:', error);
    res.status(500).json({ error: 'Failed to update favorite' });
  }
});

// Favorites page route
router.get('/favorites', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/favorites.html'));
});

// Update recipe page route
router.get('/update-recipe', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/update-recipe.html'));
});

module.exports = router;