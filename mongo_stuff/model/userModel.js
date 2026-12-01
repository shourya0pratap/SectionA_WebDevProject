const mongoose = require("mongoose");
const User = require("./User");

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

const getAllUsers = async () => {
  return await User.find().sort({ id: 1 });
};

const getUserById = async (identifier) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;
  return await User.findOne(query);
};

const registerUser = async (userData) => {
  const newUser = await User.create(userData);
  return newUser;
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  return user;
};

const updateUser = async (identifier, updateData) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;

  return await User.findOneAndUpdate(query, updateData, {
    returnDocument: "after",
    runValidators: true,
  });
};

const updateUserRole = async (identifier, role) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;

  return await User.findOneAndUpdate(
    query,
    { role },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );
};

const deleteUser = async (identifier) => {
  const query = buildIdentifierQuery(identifier);
  if (!query) return null;

  return await User.findOneAndDelete(query);
};

const changePassword = async (userObjectId, currentPassword, newPassword) => {
  const user = await User.findById(userObjectId).select("+password");
  if (!user) {
    throw new Error("User not found");
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    const error = new Error("Current password is incorrect");
    error.statusCode = 401;
    throw error;
  }

  user.password = newPassword;
  await user.save();
  return user;
};

module.exports = {
  getAllUsers,
  getUserById,
  registerUser,
  loginUser,
  updateUser,
  updateUserRole,
  deleteUser,
  changePassword,
};
