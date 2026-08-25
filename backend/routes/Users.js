const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route GET /api/users/experts
// Get all verified experts with optional filters
router.get('/experts', async (req, res) => {
  try {
    const { skill, location, minRating, availability, search } = req.query;
    const query = { role: 'expert', isActive: true };

    if (skill) query.skills = { $in: [new RegExp(skill, 'i')] };
    if (location) query.location = new RegExp(location, 'i');
    if (availability) query.availability = availability;
    if (minRating) query.rating = { $gte: parseFloat(minRating) };
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { bio: new RegExp(search, 'i') },
        { skills: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const experts = await User.find(query)
      .select('-passwordHash -notifications')
      .sort({ rating: -1, totalReviews: -1 });

    res.json({ experts });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash -notifications');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/users/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, bio, location, skills, hourlyRate, availability, avatar } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (location !== undefined) updateData.location = location;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (req.user.role === 'expert') {
      if (skills) updateData.skills = skills;
      if (hourlyRate !== undefined) updateData.hourlyRate = hourlyRate;
      if (availability) updateData.availability = availability;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true }).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/users/notifications/me
router.get('/notifications/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notifications');
    const notifications = user.notifications.sort((a, b) => b.createdAt - a.createdAt).slice(0, 20);
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/users/notifications/read
router.put('/notifications/read', protect, async (req, res) => {
  try {
    await User.updateOne(
      { _id: req.user._id },
      { $set: { 'notifications.$[].isRead': true } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;