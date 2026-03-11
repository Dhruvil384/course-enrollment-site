// Middleware to check if user is authenticated
function requireAuth(req, res, next) {
  if (req.session && req.session.studentId) {
    return next();
  }
  return res.status(401).json({ success: false, message: 'Please log in to continue' });
}

module.exports = { requireAuth };
