// Application-level middleware: runs for every request, then passes control on.
const logger = (req, res, next) => {
  console.log(
    `${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now()})`,
  );

  next();
};

module.exports = logger;
