const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['buyer', 'agent', 'admin'],
    default: 'buyer'
  },
  status: {
    type: String,
    enum: ['active', 'suspended'],
    default: 'active'
  },
  phone: {
    type: String,
    default: ''
  },
  photo: {
    type: String,
    default: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  country: {
    type: String,
    default: ''
  },
  city: {
    type: String,
    default: ''
  },
  state: {
    type: String,
    default: ''
  },
  agentType: {
    type: String,
    enum: ['business_owner', 'broker', 'freelancer', ''],
    default: ''
  },
  businessName: {
    type: String,
    default: ''
  },
  companyName: {
    type: String,
    default: ''
  },
  licenseNumber: {
    type: String,
    default: ''
  },
  taxId: {
    type: String,
    default: ''
  },
  panNumber: {
    type: String,
    default: ''
  },
  tradeLicense: {
    type: String,
    default: ''
  },
  website: {
    type: String,
    default: '',
    trim: true
  },
  portfolio: {
    type: String,
    default: '',
    trim: true
  },
  socialMedia: {
    instagram: { type: String, default: '', trim: true },
    twitter: { type: String, default: '', trim: true },
    linkedin: { type: String, default: '', trim: true },
    facebook: { type: String, default: '', trim: true },
    youtube: { type: String, default: '', trim: true }
  },
  // Token Invalidation on Password Change Defense
  passwordChangedAt: {
    type: Date
  },
  // Administrator brute-force lockout tracking (5 failed attempts -> 24-hour lockout)
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date,
    default: null
  },
  // In the PRD: Favorites are also managed in a separate compound index collection (Favorite.js) 
  // but User can maintain a list of references. We will support both to ensure safety.
  favorites: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property'
    }
  ]
}, {
  timestamps: true
});

// Encrypt password using bcrypt and update passwordChangedAt timestamp
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);

  // If modifying existing user's password, set timestamp 1 second in the past to allow immediate valid logins
  if (!this.isNew) {
    this.passwordChangedAt = new Date(Date.now() - 1000);
  }
});

// Check if user changed password after the JWT token was issued
userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET || 'jwt-default-development-secret-key-12345',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
