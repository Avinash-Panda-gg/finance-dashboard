const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/responseHelper');

const protect = async (req, res, next) => {
  let token;
  // check token (if exist)
  if (req.headers.authorization && 
      req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
 //(token not found)
  if (!token) {
    return errorResponse(res, 'Not authorized, no token provided', 401);
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
     if (!user) {
      return errorResponse(res, 'User not found', 401);
    }
    if (user.status === 'inactive') {
      return errorResponse(res, 'Your account has been deactivated', 403);
    }
     req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Not authorized, invalid token', 401);
  }
};

module.exports = { protect };