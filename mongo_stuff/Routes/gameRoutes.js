const express = require("express");
const router = express.Router();
const gameController = require("../controller/gameController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

// All /api/games routes require a valid JWT
router.use(protect);

router
  .route("/")
  .get(gameController.getAllGames)
  .post(restrictTo("admin", "superadmin"), gameController.createGame);

router
  .route("/:id")
  .get(gameController.getGameById)
  .put(restrictTo("admin", "superadmin"), gameController.updateGame)
  .delete(restrictTo("superadmin"), gameController.deleteGame);

module.exports = router;