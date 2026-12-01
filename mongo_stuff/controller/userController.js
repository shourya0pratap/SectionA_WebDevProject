const UserModel = require("../model/userModel");
const { generateToken } = require("../utils/jwt");

const ALLOWED_ROLES = ["user", "admin", "superadmin"];

const handleControllerError = (res, error, defaultStatus = 400) => {
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `A user with that ${field} already exists`,
    });
  }

  const status = error.statusCode || defaultStatus;
  return res.status(status).json({
    success: false,
    message: error.message,
  });
};

const registerUser = async (req, res) => {
  try {
    const { id, name, password, email, phone } = req.body || {};

    if (!name || !password || !email) {
      return res
        .status(400)
        .json({ success: false, message: "Name, email, and password are required" });
    }

    const userData = { name, email, password };
    if (id !== undefined && id !== null) userData.id = id;
    if (phone !== undefined && phone !== null) userData.phone = phone;

    const newUser = await UserModel.registerUser(userData);
    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      data: newUser,
    });
  } catch (error) {
    return handleControllerError(res, error, 400);
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide email and password" });
    }

    const user = await UserModel.loginUser({ email, password });
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: user,
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: error.message });
  }
};

const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.user,
  });
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Both currentPassword and newPassword are required",
      });
    }

    await UserModel.changePassword(req.user._id, currentPassword, newPassword);
    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    return handleControllerError(res, error, 400);
  }
};

const getAllUsers = async (_, res) => {
  try {
    const users = await UserModel.getAllUsers();
    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await UserModel.getUserById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { name, email, phone } = req.body || {};
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one updatable field (name, email, phone)",
      });
    }

    const updatedUser = await UserModel.updateUser(req.params.id, updates);
    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    return handleControllerError(res, error, 400);
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body || {};

    if (!role || !ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Role must be one of: ${ALLOWED_ROLES.join(", ")}`,
      });
    }

    const updatedUser = await UserModel.updateUserRole(req.params.id, role);
    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    return handleControllerError(res, error, 400);
  }
};

const deleteUser = async (req, res) => {
  try {
    const targetId = String(req.params.id || "").trim();
    if (
      targetId === String(req.user.id) ||
      targetId === String(req.user._id)
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const deletedUser = await UserModel.deleteUser(targetId);
    if (!deletedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  changePassword,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserRole,
  deleteUser,
};
