// Error-handling middleware: Express recognises it by its FOUR arguments.
// Any controller that calls next(err) ends up here.
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
};

module.exports = errorHandler;
