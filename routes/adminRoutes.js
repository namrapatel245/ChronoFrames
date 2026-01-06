const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

/* FIXED ADMIN CREDENTIALS */
const ADMIN_EMAIL = "namrapatel244@gmail.com";
const ADMIN_PASSWORD = "Namra@008";

router.post("/login", (req, res) => {
    const { email, password } = req.body;

    // Simple check
    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    // Create JWT
    const token = jwt.sign(
        { role: "admin" },
        process.env.JWT_SECRET || "secretkey",
        { expiresIn: "7d" }
    );

    res.json({ token });
});

module.exports = router;
