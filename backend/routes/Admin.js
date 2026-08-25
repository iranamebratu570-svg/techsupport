const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Request = require('../models/Request');
const Rating = require('../models/Rating');
const Payment = require('../models/Payment');
const Announcement = require('../models/Announcement');
const { protect, authorize } = require('../middleware/auth');

const adminOnly = [protect, authorize('admin')];

// @route GET /api/admin/stats
router.get('/stats', ...adminOnly, async (req, res) => {
  try {
    const [totalUsers, totalClients, totalExperts, totalRequests, completedRequests, pendingRequests] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'client' }),
      User.countDocuments({ role: 'expert' }),
      Request.countDocuments(),
      Request.countDocuments({ status: 'completed' }),
      Request.countDocuments({ status: 'pending' }),
    ]);

    const payments = await Payment.find({ status: 'completed' });
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      totalUsers, totalClients, totalExperts,
      totalRequests, completedRequests, pendingRequests,
      totalRevenue,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/admin/users
router.get('/users', ...adminOnly, async (req, res) => {
  try {
    const { role, search, isActive } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

    const users = await User.find(query).select('-passwordHash -notifications').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/admin/users/:id/toggle-active
router.put('/users/:id/toggle-active', ...adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user, message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/admin/users/:id/verify
router.put('/users/:id/verify', ...adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role !== 'expert') return res.status(400).json({ message: 'Only experts can be verified' });
    user.isVerified = !user.isVerified;
    await user.save();
    res.json({ user, message: `Expert ${user.isVerified ? 'verified' : 'unverified'}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route DELETE /api/admin/users/:id
router.delete('/users/:id', ...adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/admin/requests
router.get('/requests', ...adminOnly, async (req, res) => {
  try {
    const requests = await Request.find()
      .populate('clientId', 'name email')
      .populate('expertId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/admin/announcements
router.post('/announcements', ...adminOnly, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content required' });
    const announcement = await Announcement.create({ title, content, authorId: req.user._id });
    res.status(201).json({ announcement });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/admin/announcements
router.get('/announcements', async (req, res) => {
  try {
    const announcements = await Announcement.find({ isActive: true })
      .populate('authorId', 'name')
      .sort({ createdAt: -1 });
    res.json({ announcements });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route DELETE /api/admin/announcements/:id
router.delete('/announcements/:id', ...adminOnly, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;