const express = require("express");
const router = express.Router();
const controller = require("../controller/userController");
const { validateUserRequest } = require("../middleware/requestValidator");

// Route -> (optional middleware) -> Controller
router.get("/users", controller.getAllUsers);
router.get("/users/:uid", controller.getUserById);
router.post("/users", validateUserRequest, controller.saveUser);
router.put("/users/:uid", validateUserRequest, controller.updateUser);
router.delete("/users/:uid", controller.deleteUser);

module.exports = router;
