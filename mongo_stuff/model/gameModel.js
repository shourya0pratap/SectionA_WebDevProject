const mongoose = require("mongoose");
const Game = require("./Game");

const buildIdentifierQuery = (identifier) => {
  if (identifier === undefined || identifier === null || identifier === "") {
    return null;
  }

  const raw = String(identifier).trim();
  if (/^\d+$/.test(raw)) {
    return { id: Number(raw) };
  }

  if (mongoose.Types.ObjectId.isValid(raw) && /^[0-9a-fA-F]{24}$/.test(raw)) {
    return { _id: raw };
  }

  return null;
};

const getAll = async () => {
  return await Game.find().sort({ id: 1 });
};

const getById = async (identifier) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;
  return await Game.findOne(query);
};

const createGame = async (gameData) => {
  return await Game.create(gameData);
};

const updateGame = async (identifier, gameData) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;

  return await Game.findOneAndUpdate(query, gameData, {
    returnDocument: "after",
    runValidators: true,
  });
};

const deleteGame = async (identifier) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;

  return await Game.findOneAndDelete(query);
};

module.exports = {
  getAll,
  getById,
  createGame,
  updateGame,
  deleteGame,
};