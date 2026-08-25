const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expertId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['networking', 'hardware', 'software', 'security', 'mobile', 'database', 'cloud', 'other'],
    required: true,
  },
  urgency: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
    default: 'pending',
  },
  budget: { type: Number, default: 0 },
  completedAt: { type: Date, default: null },
  isRated: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Request', requestSchema);