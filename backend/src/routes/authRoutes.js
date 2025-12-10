const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");
const {
  validateLogin,
  validateRegister,
  validateMockLogin,
} = require("../middleware/validation");

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", validateLogin, authController.login);

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post("/register", validateRegister, authController.register);

// @route   POST /api/auth/mock-login
// @desc    Mock login for demo purposes (no real authentication)
// @access  Public
router.post("/mock-login", validateMockLogin, authController.mockLogin);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get("/profile", authenticateToken, authController.getProfile);

// @route   GET /api/auth/verify
// @desc    Verify JWT token
// @access  Private
router.get("/verify", authenticateToken, authController.verifyToken);

module.exports = router;
