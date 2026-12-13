
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import Business from '../models/business.model.js';

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Authentication is not configured',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is invalid or inactive',
      });
    }

    const business = await Business.findById(user.businessId);

    if (!business || !business.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Business account is inactive',
      });
    }

    req.user = user;
    req.business = business;
    req.businessId = business._id;

    next();
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired login token',
      });
    }

    next(error);
  }
}
