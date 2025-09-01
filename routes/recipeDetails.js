const express = require('express');
const axios = require('axios');
const path = require('path');
const router = express.Router();

// Recipe details page route - MUST come after the information route
router.get('/:id/information', async (req, res) => {
  try {
    const recipeId = req.params.id;
    
    const response = await axios.get(`https://api.spoonacular.com/recipes/${recipeId}/information?apiKey=${process.env.API_KEY}`);
    
    // Return simplified JSON with required fields
    const recipe = response.data;
    const simplifiedData = {
      image: recipe.image,
      title: recipe.title,
      summary: recipe.summary,
      readyInMinutes: recipe.readyInMinutes,
      servings: recipe.servings,
      instructions: recipe.instructions,
      extendedIngredients: recipe.extendedIngredients,
      id: recipe.id
    };
    
    res.json(simplifiedData);
  } catch (error) {
    console.error('Error fetching recipe details:', error?.response?.data || error.message);
    res.status(500).json({ message: 'Error fetching recipe details' });
  }
});

// Recipe details HTML page route
router.get('/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/recipeDetails.html'));
});

module.exports = router;