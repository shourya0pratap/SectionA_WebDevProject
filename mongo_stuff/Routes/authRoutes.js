const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);
router.get("/me", protect, userController.getMe);
router.patch("/change-password", protect, userController.changePassword);

module.exports = router;
