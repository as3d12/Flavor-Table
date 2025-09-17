const express = require("express");
const pg = require("pg");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require('dotenv').config();
const router = express.Router();
const routeGuard = require("../middleware/verifyToken");


const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL
});




router.post("/register", async (req, res) => {
    try {
        const { username,email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query("INSERT INTO users(username,email,password) VALUES($1,$2,$3) RETURNING id", [username,email, hashedPassword]);
        res.status(201).json({ userId: result.rows[0].id });
    } catch (error) {
        console.error("Error registering user:", error);
        res.status(500).json({ error: "Internal server error" });
    }

});

router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const result = await pool.query("SELECT * FROM users WHERE username=$1", [username]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Invalid username or password" });
        }
        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid username or password" });
        }
        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (error) {
        console.error("Error logging in user:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.get("/api/users/profile", routeGuard, async (req, res) => {
    try {
        const result = await pool.query("SELECT username, email FROM users WHERE id=$1", [req.user.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error fetching profile:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// PUT /api/users/profile - Update user profile (protected)
router.put("/api/users/profile", routeGuard, async (req, res) => {
    try {
        const { username, email } = req.body;
        const result = await pool.query(
            "UPDATE users SET username=$1, email=$2 WHERE id=$3 RETURNING username, email",
            [username, email, req.user.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// PUT /api/users/password - Update user password (protected)
router.put("/api/users/password", routeGuard, async (req, res) => {
    try {
        const { password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            "UPDATE users SET password=$1 WHERE id=$2",
            [hashedPassword, req.user.id]
        );
        res.json({ message: "Password updated successfully" });
    } catch (error) {
        console.error("Error updating password:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports = router;