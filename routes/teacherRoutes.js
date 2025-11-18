const express = require("express");
const router = express.Router();
const { isTeacher } = require("../middleware/auth");

router.get("/dashboard", isTeacher, (req, res) => {
    res.render("teacher/dashboard", { user: req.session.user });
});

module.exports = router;
