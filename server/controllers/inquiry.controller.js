const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');
const Agent = require('../models/Agent');

// Helper to sanitize incoming user strings and prevent Stored XSS
function sanitizeText(str) {
  if (typeof str !== 'string') return '';
  return str
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// @desc    Submit an inquiry on a property or general contact form
// @route   POST /api/inquiries or POST /api/contact
// @access  Public
exports.createInquiry = async (req, res, next) => {
  try {
    const { property, name, email, phone, message, subject, inquiryType } = req.body;

    let propDoc = null;
    let actualInquiryType = inquiryType || (property ? 'property' : 'general');

    if (property) {
      propDoc = await Property.findById(property);
      if (!propDoc) {
        return res.status(404).json({
          success: false,
          error: 'Property not found'
        });
      }
    }

    const inquiry = await Inquiry.create({
      property: propDoc ? propDoc._id : null,
      inquiryType: actualInquiryType,
      subject: sanitizeText(subject || (propDoc ? `Inquiry regarding ${propDoc.title}` : 'General Inquiry')),
      name: sanitizeText(name) || 'Guest',
      email: email ? email.trim() : '',
      phone: sanitizeText(phone),
      message: sanitizeText(message)
    });

    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully',
      data: inquiry
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Subscribe to Curated Luxury Market Intelligence VIP Newsletter / Private Client Registry
// @route   POST /api/newsletter
// @access  Public
exports.subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email format'
      });
    }

    // Check if this email has already registered
    const existing = await Inquiry.findOne({
      email: cleanEmail,
      inquiryType: 'newsletter'
    });

    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'You are already registered in our Private Client Registry.',
        data: existing
      });
    }

    // Create the VIP Client Registry lead in MongoDB Atlas
    const subscription = await Inquiry.create({
      inquiryType: 'newsletter',
      subject: 'Private Client Registry Subscription',
      name: 'Private Client Subscriber',
      email: cleanEmail,
      message: 'Subscribed to Curated Luxury Market Intelligence VIP Newsletter / Private Client Registry from website footer.',
      status: 'new'
    });

    res.status(201).json({
      success: true,
      message: 'Welcome to our Private Client Registry. Your subscription is confirmed.',
      data: subscription
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get inquiries (Agent: only own listings; Admin: all)
// @route   GET /api/inquiries
// @access  Private (Agent/Admin)
exports.getInquiries = async (req, res, next) => {
  try {
    let query;
    const filter = {};

    if (req.query.type) {
      filter.inquiryType = req.query.type;
    }
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    if (req.user.role === 'admin') {
      // Admins see all inquiries
      query = Inquiry.find(filter).populate({
        path: 'property',
        select: 'title address price type images'
      });
    } else if (req.user.role === 'agent') {
      // Find agent profile linked to user
      const agent = await Agent.findOne({ email: req.user.email });
      if (!agent) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: []
        });
      }

      // Find all property IDs listed by this agent
      const properties = await Property.find({ agent: agent._id }).select('_id');
      const propertyIds = properties.map(p => p._id);

      // Fetch inquiries for these properties only
      filter.property = { $in: propertyIds };
      filter.inquiryType = 'property'; // Agents only see their property inquiries

      query = Inquiry.find(filter).populate({
        path: 'property',
        select: 'title address price type images'
      });
    } else {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view inquiries'
      });
    }

    const inquiries = await query.sort('-createdAt');

    res.status(200).json({
      success: true,
      count: inquiries.length,
      data: inquiries
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update inquiry status
// @route   PUT /api/inquiries/:id
// @access  Private (Agent/Admin)
exports.updateInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id).populate('property');
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        error: 'Inquiry not found'
      });
    }

    // BOLA / IDOR Verification: Agents can only update inquiries on their own property listings
    if (req.user.role !== 'admin') {
      const agent = await Agent.findOne({ email: req.user.email });
      if (!agent || !inquiry.property || inquiry.property.agent.toString() !== agent._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to modify this inquiry'
        });
      }
    }

    if (req.body.status) {
      const ALLOWED_STATUSES = ['new', 'contacted', 'resolved', 'closed'];
      if (typeof req.body.status !== 'string' || !ALLOWED_STATUSES.includes(req.body.status.trim().toLowerCase())) {
        return res.status(400).json({
          success: false,
          error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`
        });
      }
      inquiry.status = req.body.status.trim().toLowerCase();
    }

    await inquiry.save();

    res.status(200).json({
      success: true,
      message: 'Inquiry updated successfully',
      data: inquiry
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete inquiry
// @route   DELETE /api/inquiries/:id
// @access  Private (Admin)
exports.deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        error: 'Inquiry not found'
      });
    }

    await inquiry.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Inquiry deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};
