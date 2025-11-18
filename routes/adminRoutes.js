const express = require("express");
const router = express.Router();
const { isAdmin } = require("../middleware/auth");

router.get("/dashboard", isAdmin, (req, res) => {
    res.render("admin/dashboard", { user: req.session.user });
});

module.exports = router;
