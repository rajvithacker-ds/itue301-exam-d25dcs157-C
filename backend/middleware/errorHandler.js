// last middleware: turns any error into clean JSON, no stack trace
function errorHandler(err, req, res, next) {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: errors.join("; "), errors });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}` });
  }
  console.error("[ERROR]", err.message);
  res.status(500).json({ success: false, message: "Something went wrong on the server" });
}

module.exports = errorHandler;
