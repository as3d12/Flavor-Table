const jwt = require("jsonwebtoken");
require('dotenv').config();


function routeGuard(req, res, next) {
    const authHeader = req.headers["authorization"];

    const tokenFromHeader = authHeader && authHeader.split(" ")[1];
    const tokenFromQuery = req.query.token;
    const token= tokenFromHeader || tokenFromQuery;
    if (!token) {
        return res.status(401).send("Access token missing");
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded) {
            return res.status(401).send("Invalid token");
        }

        req.user = decoded;

        next();
    } catch (error) {

        return res.status(403).send("Forbidden");
    }
}

module.exports = routeGuard;