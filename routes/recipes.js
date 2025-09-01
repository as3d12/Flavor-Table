const express = require('express');
const axios = require('axios');
const path = require('path');
const router = express.Router();

router.get('/Random', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/randomRecipes.html'));
});

router.get('/Random/api/data', async (req, res) => {
  try {
    const response = await axios.get(`https://api.spoonacular.com/recipes/random?apiKey=${process.env.API_KEY}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching data:', error?.response?.data || error.message);
    res.status(500).json({ message: 'Error fetching products' });
  }
});

module.exports = router;