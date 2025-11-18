const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const pool = require("../db");

// Login Page
router.get("/login", (req, res) => {
    res.render("auth/login", { error: null });
});

// Login Request
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const [user] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
        if (!user[0]) return res.render("auth/login", { error: "Invalid credentials" });

        const [rows] = await db.query(
            "SELECT * FROM users WHERE email = ? LIMIT 1",
            [email]
        );

        const match = await bcrypt.compare(password, user[0].password);
        if (!match) return res.render("auth/login", { error: "Invalid credentials" });

        req.session.user = user[0];

        if (user[0].role === "admin") return res.redirect("/admin/dashboard");
        if (user[0].role === "teacher") return res.redirect("/teacher/dashboard");
        
    } catch (err) {
        res.send("Login Error");
    }
});

// Logout
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/auth/login");
});

module.exports = router;
