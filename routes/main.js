const express = require("express");
const router = express.Router();
const pool = require("../db");

// Home route
router.get("/", async (req, res) => {
  try {
    const [students] = await pool.query("SELECT * FROM students ORDER BY id DESC");
    res.render("index", { students });
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).send("Error loading students");
  }
});

module.exports = router;
