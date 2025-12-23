const mongoose = require('mongoose');

const authUserSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

authUserSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for faster email lookups
authUserSchema.index({ email: 1 });
const AuthUser = mongoose.model('AuthUser', authUserSchema);

module.exports = AuthUser;

