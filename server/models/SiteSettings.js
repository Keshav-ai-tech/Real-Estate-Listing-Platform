const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
  siteName: {
    type: String,
    default: 'Estate'
  },
  tagline: {
    type: String,
    default: 'Premium Luxury Real Estate'
  },
  email: {
    type: String,
    default: 'contact@estate.com'
  },
  phone: {
    type: String,
    default: '+1 (212) 555-0199'
  },
  address: {
    type: String,
    default: '500 Fifth Avenue, 42nd Fl, New York, NY 10110'
  },
  officeHours: {
    type: String,
    default: 'Monday – Friday, 9:00 AM – 6:00 PM EST'
  },
  city: {
    type: String,
    default: 'New York'
  },
  state: {
    type: String,
    default: 'NY'
  },
  country: {
    type: String,
    default: 'United States'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);

