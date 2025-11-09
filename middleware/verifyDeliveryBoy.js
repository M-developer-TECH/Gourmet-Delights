// middlewares/deliveryBoy.js
const jwt = require('jsonwebtoken');

// Middleware to verify delivery boy
function verifyDeliveryBoy(req, res, next) {
  const token = req.headers['x-delivery-token'];
  if (!token) return res.status(401).json({ success: false, message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.DELIVERY_BOY_SECRET);
    req.deliveryBoy = decoded; // Save decoded info for use in routes
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

module.exports = verifyDeliveryBoy;
