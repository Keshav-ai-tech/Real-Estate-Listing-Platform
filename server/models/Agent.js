const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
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
  phone: {
    type: String,
    required: [true, 'Please add a phone number']
  },
  photo: {
    type: String,
    default: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  agency: {
    type: String,
    required: [true, 'Please add an agency or business name']
  },
  agentType: {
    type: String,
    enum: ['business_owner', 'broker', 'freelancer', ''],
    default: 'broker'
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
    type: String, // e.g. RERA No., State License No., DLD Broker Card
    default: ''
  },
  taxId: {
    type: String, // e.g. GSTIN, EIN, VAT, ABN
    default: ''
  },
  panNumber: {
    type: String, // Indian PAN
    default: ''
  },
  tradeLicense: {
    type: String, // UAE / Commercial trade license
    default: ''
  },
  country: {
    type: String,
    default: ''
  },
  state: {
    type: String,
    default: ''
  },
  city: {
    type: String,
    default: ''
  },
  specialization: {
    type: String,
    default: ''
  },
  bio: String,
  yearsOfExperience: {
    type: Number,
    default: 0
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
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'pending'
  },
  listings: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property'
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model('Agent', agentSchema);
