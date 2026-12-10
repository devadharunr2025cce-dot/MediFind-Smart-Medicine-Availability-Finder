function notFound(req, res) {
  res.status(404).json({ message: 'API route not found.' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Please check the medicine details.',
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'The requested record ID is invalid.' });
  }
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'The request body must contain valid JSON.' });
  }
  console.error(error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
}

module.exports = { notFound, errorHandler };
