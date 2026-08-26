const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Notifications are embedded in the User model
// These routes are thin wrappers around users routes for convenience

router.get('/', protect, async (req, res) => {
  const User = require('../models/User');
  try {
    const user = await User.findById(req.user._id).select('notifications');
    res.json({ notifications: user.notifications.sort((a, b) => b.createdAt - a.createdAt).slice(0, 30) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/read-all', protect, async (req, res) => {
  const User = require('../models/User');
  try {
    await User.updateOne({ _id: req.user._id }, { $set: { 'notifications.$[].isRead': true } });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;