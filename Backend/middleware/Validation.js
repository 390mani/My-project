const validationMiddleware = (req, res, next) => {
  // Basic validation for request body
  if (req.method === "POST" || req.method === "PUT") {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "Request body cannot be empty" });
    }
  }
  next();
};

module.exports = validationMiddleware;
