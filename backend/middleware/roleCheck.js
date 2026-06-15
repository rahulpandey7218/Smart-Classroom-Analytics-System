const User = require('../models/User');

const roleCheck = (roles) => {
  const normalizedRoles = roles.map((role) => role?.toString().trim().toLowerCase());
  
  return async (req, res, next) => {
    // Get user role from req.user
    let userRole = req.user?.role;
    
    // If not found, try to fetch from DB
    if (!userRole && req.user?.id) {
      try {
        const user = await User.findById(req.user.id).select('role');
        if (user) {
          userRole = user.role?.toString().trim().toLowerCase();
          req.user.role = userRole;
        }
      } catch (err) {
        console.error('Error fetching user role:', err);
      }
    }

    // Check if user has required role
    if (!userRole || !normalizedRoles.includes(userRole)) {
      console.log(`Role check failed: userRole=${userRole}, required=${normalizedRoles}`);
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }
    
    console.log(`Role check passed: userRole=${userRole}`);
    next();
  };
};

module.exports = roleCheck;
