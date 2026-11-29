const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: false,
    default: null
  },
  inquiryType: {
    type: String,
    enum: ['property', 'general', 'newsletter'],
    default: 'property'
  },
  subject: {
    type: String,
    default: 'General Inquiry'
  },
  name: {
    type: String,
    default: 'Private Client Subscriber',
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add your email'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ],
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: 'Subscribed to Curated Luxury Market Intelligence VIP Newsletter / Private Client Registry.'
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'resolved', 'closed'],
    default: 'new'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Inquiry', inquirySchema);
