const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Request = require('../models/Request');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route POST /api/payments/create-intent
router.post('/create-intent', protect, authorize('client'), async (req, res) => {
  try {
    const { requestId, amount } = req.body;
    const request = await Request.findById(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    // Placeholder - in production use Stripe
    const fakeClientSecret = `pi_fake_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`;

    const payment = await Payment.create({
      requestId,
      clientId: req.user._id,
      expertId: request.expertId,
      amount,
      status: 'pending',
      stripePaymentId: fakeClientSecret,
    });

    res.json({ clientSecret: fakeClientSecret, paymentId: payment._id });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/payments/confirm (placeholder)
router.post('/confirm', protect, async (req, res) => {
  try {
    const { paymentId } = req.body;
    const payment = await Payment.findById(paymentId);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status = 'completed';
    await payment.save();

    // Update expert earnings
    await User.findByIdAndUpdate(payment.expertId, {
      $inc: { totalEarnings: payment.amount },
    });

    res.json({ payment, message: 'Payment confirmed (test mode)' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/payments/history
router.get('/history', protect, async (req, res) => {
  try {
    const query = req.user.role === 'expert'
      ? { expertId: req.user._id }
      : { clientId: req.user._id };

    const payments = await Payment.find(query)
      .populate('requestId', 'title')
      .populate('clientId', 'name')
      .populate('expertId', 'name')
      .sort({ createdAt: -1 });

    res.json({ payments });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/payments/webhook (placeholder)
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  // In production: verify Stripe webhook signature, handle events
  console.log('Webhook received (placeholder)');
  res.json({ received: true });
});

module.exports = router;