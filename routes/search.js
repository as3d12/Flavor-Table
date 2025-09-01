const express = require('express');
const axios = require('axios');
const path = require('path');
const router = express.Router();

router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/search.html'));
});

router.get('/api/ingredients', async (req, res) => {
  try {
    const ingredients = req.query.ingredients;
    const number = req.query.number || 5;
    
    if (!ingredients) {
      return res.status(400).json({ message: 'Ingredients parameter is required' });
    }

    const response = await axios.get(`https://api.spoonacular.com/recipes/findByIngredients?ingredients=${ingredients}&number=${number}&apiKey=${process.env.API_KEY}`);
    
    // Return simplified JSON with required fields
    const simplifiedData = response.data.map(recipe => ({
      title: recipe.title,
      image: recipe.image,
      usedIngredients: recipe.usedIngredients.map(ing => ing.name),
      missedIngredients: recipe.missedIngredients.map(ing => ing.name)
    }));
    
    res.json(simplifiedData);
  } catch (error) {
    console.error('Error fetching data:', error?.response?.data || error.message);
    res.status(500).json({ message: 'Error fetching recipes by ingredients' });
  }
});

module.exports = router;