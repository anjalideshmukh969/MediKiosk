// Unknown URL
export const notFound = (req, res) =>
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });

// ONE place for every error. Express 5 sends any error thrown in an async
// controller here automatically, so controllers need no try/catch.
export const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message;

  if (err.type === "entity.parse.failed") { status = 400; message = "Malformed JSON"; }
  else if (err.type === "entity.too.large") { status = 413; message = "Request too large"; }
  else if (err.name === "MulterError") {
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File is too large (max 10 MB)" : "Upload error";
  }
  else if (err.name === "CastError") { status = 400; message = "Invalid id"; }
  else if (err.name === "ValidationError") { status = 422; message = err.message; }
  else if (err.code === 11000) { status = 409; message = "Already exists"; }

  if (status >= 500) {
    console.error(err); // full detail only in OUR log
    if (process.env.NODE_ENV === "production") message = "Something went wrong";
  }
  res.status(status).json({ message });
};
