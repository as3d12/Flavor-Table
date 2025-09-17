require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const pg = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// Static files first
app.use(express.static('public'));

// Database connection
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});

// Make pool available to routes
app.locals.pool = pool;

const homeRouter = require('./routes/home');
app.use('/home', homeRouter);

const recipesRouter = require('./routes/recipes');
app.use('/recipes', recipesRouter);

const searchRouter = require('./routes/search');
app.use('/recipes/search', searchRouter);

// Recipe Details route - this handles /recipes/:id
const recipeDetailsRouter = require('./routes/recipeDetails');
app.use('/recipes', recipeDetailsRouter);

const favoritesRouter = require('./routes/favorites');
app.use('', favoritesRouter);

const authRouter = require('./routes/auth');
app.use('/auth', authRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});



app.use((req, res) => {
  res.status(404).send('Something went wrong!<a href="/get"> Go Back</a>');
  console.log(`404 Not Found: ${req.originalUrl}`);
});
