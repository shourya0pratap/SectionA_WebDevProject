require("dotenv").config();
const express = require("express");
const logger = require("./middleware/logger");
const userRouter = require("./router/userRouter");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Global (application-level) middleware
app.use(express.json()); // built-in: parses JSON bodies into req.body
app.use(logger);         // custom: logs every request

// 2. Routes (Router -> Controller -> Model)
app.use("/api", userRouter);

// 3. 404 handler for unknown routes
app.use((_, res) => {
  res.status(404).json({ message: "Route not found" });
});

// 4. Global error-handling middleware (always last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
