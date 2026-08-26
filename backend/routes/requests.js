const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Helper to send notification
const sendNotification = async (io, targetUserId, notification) => {
  // Save to DB
  await User.updateOne(
    { _id: targetUserId },
    { $push: { notifications: { $each: [notification], $position: 0 } } }
  );
  // Emit real-time if connected
  const connectedUsers = require('../server').connectedUsers;
  const socketId = connectedUsers?.get(String(targetUserId));
  if (socketId && io) {
    io.to(socketId).emit('notification', notification);
  }
};

// @route GET /api/requests - Get open requests (for experts)
router.get('/', protect, async (req, res) => {
  try {
    const { category, urgency, status, search } = req.query;
    const query = {};

    if (req.user.role === 'client') {
      query.clientId = req.user._id;
    } else if (req.user.role === 'expert') {
      // Show pending requests + requests assigned to this expert
      if (status) {
        query.status = status;
        if (status === 'pending') {
          // all pending requests
        } else {
          query.expertId = req.user._id;
        }
      } else {
        query.$or = [{ status: 'pending' }, { expertId: req.user._id }];
      }
    }

    if (category) query.category = category;
    if (urgency) query.urgency = urgency;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
      ];
    }

    const requests = await Request.find(query)
      .populate('clientId', 'name avatar rating location')
      .populate('expertId', 'name avatar rating')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/requests - Create request (clients only)
router.post('/', protect, authorize('client'), async (req, res) => {
  try {
    const { title, description, category, urgency, budget } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description and category are required' });
    }

    const request = await Request.create({
      clientId: req.user._id,
      title,
      description,
      category,
      urgency: urgency || 'medium',
      budget: budget || 0,
    });

    await request.populate('clientId', 'name avatar rating location');
    res.status(201).json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route GET /api/requests/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('clientId', 'name avatar rating location bio')
      .populate('expertId', 'name avatar rating skills bio');

    if (!request) return res.status(404).json({ message: 'Request not found' });

    // Check authorization
    const isClient = String(request.clientId._id) === String(req.user._id);
    const isExpert = request.expertId && String(request.expertId._id) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isExpert && !isAdmin && request.status !== 'pending') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/requests/:id/accept - Expert accepts a request
router.put('/:id/accept', protect, authorize('expert'), async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Request is no longer available' });
    }

    request.expertId = req.user._id;
    request.status = 'accepted';
    await request.save();
    await request.populate('clientId', 'name avatar');
    await request.populate('expertId', 'name avatar');

    const io = req.app.get('io');
    await sendNotification(io, request.clientId._id, {
      message: `${req.user.name} accepted your request: "${request.title}"`,
      type: 'success',
      link: `/requests/${request._id}`,
    });

    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/requests/:id/start - Mark as in-progress
router.put('/:id/start', protect, authorize('expert'), async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (String(request.expertId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    request.status = 'in-progress';
    await request.save();
    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/requests/:id/complete - Mark as completed
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const isExpert = String(request.expertId) === String(req.user._id);
    const isClient = String(request.clientId) === String(req.user._id);

    if (!isExpert && !isClient && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    request.status = 'completed';
    request.completedAt = new Date();
    await request.save();

    const io = req.app.get('io');
    const targetId = isExpert ? request.clientId : request.expertId;
    await sendNotification(io, targetId, {
      message: `Request "${request.title}" has been marked as completed`,
      type: 'success',
      link: `/requests/${request._id}`,
    });

    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/requests/:id/cancel
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    const isClient = String(request.clientId) === String(req.user._id);
    if (!isClient && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    request.status = 'cancelled';
    await request.save();
    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;