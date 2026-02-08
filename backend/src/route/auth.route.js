const express = require("express");
const { register, login } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", register);  // ✅ function reference
router.post("/login", login);        // ✅ function reference

module.exports = router;
