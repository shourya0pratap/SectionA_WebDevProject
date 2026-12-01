require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const authRoutes = require("./Routes/authRoutes");
const userRoutes = require("./Routes/userRoutes");
const gameRoutes = require("./Routes/gameRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const URL = process.env.URL;

if (!URL) {
  console.error("Missing required environment variable: URL");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("Missing required environment variable: JWT_SECRET");
  process.exit(1);
}

// Middleware to parse incoming JSON requests
app.use(express.json());

// Root Endpoint
app.get("/", (_, res) => {
  res.status(200).json({ success: true, message: "API is up and running!" });
});

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/games", gameRoutes);
// Backward-compatible auth aliases (/api/register, /api/login, /api/me)
app.use("/api", authRoutes);

// 404 Handler (Express 5 compatible)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global Error Handler
app.use((err, _, res, __) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON payload" });
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// Database Connection & Server Startup
async function startServer() {
  try {
    await mongoose.connect(URL);
    console.log("Connected to MongoDB successfully!");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };