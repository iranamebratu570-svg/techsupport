const express = require('express');
const router = express.Router();
const Rating = require('../models/Rating');
const Request = require('../models/Request');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route POST /api/ratings - Create a rating
router.post('/', protect, authorize('client'), async (req, res) => {
  try {
    const { requestId, rating, review } = req.body;
    if (!requestId || !rating) {
      return res.status(400).json({ message: 'Request ID and rating are required' });
    }

    const request = await Request.findById(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (String(request.clientId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (request.status !== 'completed') {
      return res.status(400).json({ message: 'Request must be completed before rating' });
    }
    if (request.isRated) {
      return res.status(400).json({ message: 'Request already rated' });
    }

    const ratingDoc = await Rating.create({
      requestId,
      clientId: req.user._id,
      expertId: request.expertId,
      rating,
      review: review || '',
    });

    // Update expert's average rating
    const allRatings = await Rating.find({ expertId: request.expertId });
    const avgRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
    await User.findByIdAndUpdate(request.expertId, {
      rating: Math.round(avgRating * 10) / 10,
      totalReviews: allRatings.length,
    });

    // Mark request as rated
    request.isRated = true;
    await request.save();

    res.status(201).json({ rating: ratingDoc });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/ratings/expert/:expertId
router.get('/expert/:expertId', async (req, res) => {
  try {
    const ratings = await Rating.find({ expertId: req.params.expertId })
      .populate('clientId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ ratings });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;