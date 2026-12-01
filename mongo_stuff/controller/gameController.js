const gameModel = require("../model/gameModel");

const handleGameError = (res, error, defaultStatus = 400) => {
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `A game with that ${field} already exists`,
    });
  }
  return res.status(defaultStatus).json({ success: false, message: error.message });
};

const getAllGames = async (_, res) => {
  try {
    const games = await gameModel.getAll();
    return res.status(200).json({ success: true, count: games.length, data: games });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getGameById = async (req, res) => {
  try {
    const game = await gameModel.getById(req.params.id);

    if (!game) {
      return res.status(404).json({ success: false, message: "Game not found" });
    }
    return res.status(200).json({ success: true, data: game });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createGame = async (req, res) => {
  try {
    const { id, title, price, rating, genre } = req.body || {};
    const gameData = { title, price, rating, genre };
    if (id !== undefined && id !== null) gameData.id = id;

    const newGame = await gameModel.createGame(gameData);
    return res.status(201).json({ success: true, data: newGame });
  } catch (error) {
    return handleGameError(res, error, 400);
  }
};

const updateGame = async (req, res) => {
  try {
    const { title, price, rating, genre } = req.body || {};
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (price !== undefined) updates.price = price;
    if (rating !== undefined) updates.rating = rating;
    if (genre !== undefined) updates.genre = genre;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one updatable field (title, price, rating, genre)",
      });
    }

    const updatedGame = await gameModel.updateGame(req.params.id, updates);

    if (!updatedGame) {
      return res.status(404).json({ success: false, message: "Game not found" });
    }
    return res.status(200).json({ success: true, data: updatedGame });
  } catch (error) {
    return handleGameError(res, error, 400);
  }
};

const deleteGame = async (req, res) => {
  try {
    const deletedGame = await gameModel.deleteGame(req.params.id);

    if (!deletedGame) {
      return res.status(404).json({ success: false, message: "Game not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Game deleted successfully",
      data: deletedGame,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
};