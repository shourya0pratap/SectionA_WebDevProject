// Route-level middleware: runs before the controller and can stop the request early.
const validateUserRequest = (req, res, next) => {
  const { name, email } = req.body || {}; // req.body is undefined when no JSON body is sent
  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required" });
  }
  next(); // hand control to the next handler (the controller)
};

module.exports = { validateUserRequest };
