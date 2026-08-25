const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['client', 'expert', 'admin'], default: 'client' },
  location: { type: String, default: '' },
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false }, // For experts: admin verified
  bio: { type: String, default: '' },
  skills: [{ type: String }], // For experts
  hourlyRate: { type: Number, default: 0 }, // For experts
  availability: { type: String, enum: ['available', 'busy', 'offline'], default: 'available' },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  notifications: [{
    message: String,
    type: { type: String, enum: ['info', 'success', 'warning', 'request', 'message'] },
    isRead: { type: Boolean, default: false },
    link: String,
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

// Match password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);