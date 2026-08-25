/**
 * Admin Authorization Middleware
 * Verifies that the authenticated user possesses the 'admin' role
 */
export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Admin privileges required.',
    });
  }
  next();
};

export default adminOnly;
