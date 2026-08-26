const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Request = require('../models/Request');
const { protect } = require('../middleware/auth');

// @route GET /api/messages/:requestId - Get messages for a request
router.get('/:requestId', protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    // Only client and expert of this request (or admin) can see messages
    const isClient = String(request.clientId) === String(req.user._id);
    const isExpert = request.expertId && String(request.expertId) === String(req.user._id);
    if (!isClient && !isExpert && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const messages = await Message.find({ requestId: req.params.requestId })
      .populate('senderId', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark messages as read for this user
    await Message.updateMany(
      { requestId: req.params.requestId, receiverId: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/messages/:requestId - Send a message
router.post('/:requestId', protect, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Message content is required' });

    const request = await Request.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const isClient = String(request.clientId) === String(req.user._id);
    const isExpert = request.expertId && String(request.expertId) === String(req.user._id);
    if (!isClient && !isExpert) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const receiverId = isClient ? request.expertId : request.clientId;

    const message = await Message.create({
      requestId: req.params.requestId,
      senderId: req.user._id,
      receiverId,
      content,
    });

    await message.populate('senderId', 'name avatar');

    res.status(201).json({ message });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;