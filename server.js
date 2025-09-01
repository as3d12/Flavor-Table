require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
app.use(cors());

// Static files first
app.use(express.static('public'));

const homeRouter = require('./routes/home');
app.use('/home', homeRouter);

const recipesRouter = require('./routes/recipes');
app.use('/recipes', recipesRouter);

const searchRouter = require('./routes/search');
app.use('/recipes/search', searchRouter);

// Recipe Details route - this handles /recipes/:id
const recipeDetailsRouter = require('./routes/recipeDetails');
app.use('/recipes', recipeDetailsRouter);

// Favorites route
app.get('/favorites', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/favorites.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

app.use((req, res) => {
  res.status(404).send('Something went wrong!<a href="/get"> Go Back</a>');

});