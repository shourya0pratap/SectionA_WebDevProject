const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const {
  protect,
  restrictTo,
  restrictToSelfOrRoles,
} = require("../middleware/authMiddleware");

// All /api/users routes require a valid JWT
router.use(protect);

// Current authenticated user's profile
router.get("/me", userController.getMe);

// Admin & Superadmin: list all users
router.get("/", restrictTo("admin", "superadmin"), userController.getAllUsers);

// Superadmin only: update a user's role
router.patch(
  "/:id/role",
  restrictTo("superadmin"),
  userController.updateUserRole
);

// Self or Admin/Superadmin: view or update user; Superadmin: delete user
router
  .route("/:id")
  .get(
    restrictToSelfOrRoles("admin", "superadmin"),
    userController.getUserById
  )
  .put(restrictToSelfOrRoles("admin", "superadmin"), userController.updateUser)
  .delete(restrictTo("superadmin"), userController.deleteUser);

module.exports = router;