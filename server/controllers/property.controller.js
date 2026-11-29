const mongoose = require('mongoose');
const Property = require('../models/Property');
const Agent = require('../models/Agent');
const User = require('../models/User');
const Favorite = require('../models/Favorite');
const Inquiry = require('../models/Inquiry');
const APIFeatures = require('../utils/apiFeatures');
const { propertyCache } = require('../utils/cache');

// Helper to escape regex metacharacters and eliminate ReDoS vulnerabilities
function escapeRegex(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// @desc    Get all properties (with filtering, search, sorting, geo, pagination)
// @route   GET /api/properties
// @access  Public
exports.getProperties = async (req, res, next) => {
  try {
    // Map country query to nested address.country with ReDoS defense
    if (req.query.country && typeof req.query.country === 'string') {
      req.query['address.country'] = { $regex: new RegExp(escapeRegex(req.query.country.trim()), 'i') };
      delete req.query.country;
    }

    // Map city query to nested address.city with ReDoS defense
    if (req.query.city && typeof req.query.city === 'string') {
      req.query['address.city'] = { $regex: new RegExp(escapeRegex(req.query.city.trim()), 'i') };
      delete req.query.city;
    }

    // Map minPrice and maxPrice to price range
    if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
      req.query.price = req.query.price || {};
      if (req.query.minPrice !== undefined && req.query.minPrice !== '') {
        req.query.price.$gte = Number(req.query.minPrice);
        delete req.query.minPrice;
      }
      if (req.query.maxPrice !== undefined && req.query.maxPrice !== '') {
        req.query.price.$lte = Number(req.query.maxPrice);
        delete req.query.maxPrice;
      }
    }

    // Map bedrooms and bathrooms to $gte
    if (req.query.bedrooms && req.query.bedrooms !== '') {
      req.query.bedrooms = { $gte: Number(req.query.bedrooms) };
    }
    if (req.query.bathrooms && req.query.bathrooms !== '') {
      const b = String(req.query.bathrooms).replace('+', '');
      req.query.bathrooms = { $gte: Number(b) };
    }

    // If agent query passed, resolve string/email to ObjectId if needed
    if (req.query.agent && !mongoose.Types.ObjectId.isValid(req.query.agent)) {
      const safeAgentQuery = escapeRegex(String(req.query.agent).replace(/-/g, ' '));
      const matchedAgent = await Agent.findOne({
        $or: [
          { email: String(req.query.agent).trim().toLowerCase() },
          { name: new RegExp('^' + safeAgentQuery + '$', 'i') }
        ]
      });
      if (matchedAgent) {
        req.query.agent = matchedAgent._id;
      }
    }

    // Option A: If not explicitly requesting all properties (e.g. from agent dashboard or admin moderation),
    // hide listings from pending/rejected agents from public search
    if (!req.query.includeUnapproved && !req.query.agent) {
      const unapprovedAgents = await Agent.find({
        status: { $in: ['pending', 'rejected', 'suspended'] }
      }).select('_id');
      if (unapprovedAgents.length > 0) {
        const unapprovedIds = unapprovedAgents.map(a => a._id);
        req.query.agent = { $nin: unapprovedIds };
      }
    } else if (req.query.includeUnapproved) {
      delete req.query.includeUnapproved;
    }

    // In-Memory Read-Through Cache Check for Public Catalog Queries
    const isPublicQuery = !req.headers.authorization && !req.cookies?.token && !req.query.includeUnapproved;
    const cacheKey = isPublicQuery ? 'props:' + JSON.stringify(req.query) : null;

    if (cacheKey) {
      const cached = propertyCache.get(cacheKey);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return res.status(200).json({
          success: true,
          count: cached.count,
          total: cached.total,
          data: cached.data
        });
      }
    }

    // Determine if we need total count for pagination calculations
    const featuresForCount = new APIFeatures(Property.find(), req.query)
      .filter()
      .search()
      .geoFilter();
    const totalCount = await featuresForCount.query.countDocuments();

    // Execute query with pagination, sorting, and .lean() for 3-5x faster deserialization
    const features = new APIFeatures(Property.find().populate('agent').lean(), req.query)
      .filter()
      .search()
      .geoFilter()
      .sort()
      .paginate();
      
    const properties = await features.query;

    if (cacheKey) {
      propertyCache.set(cacheKey, {
        count: properties.length,
        total: totalCount,
        data: properties
      });
      res.setHeader('X-Cache', 'MISS');
    }

    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');

    res.status(200).json({
      success: true,
      count: properties.length,
      total: totalCount,
      data: properties
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
exports.getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('agent').lean();

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    res.setHeader('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');

    res.status(200).json({
      success: true,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create property
// @route   POST /api/properties
// @access  Private (Agent/Admin)
exports.createProperty = async (req, res, next) => {
  try {
    // 1. Ensure user is an agent or admin
    if (req.user.role !== 'agent' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only agents or admins can create property listings'
      });
    }

    // 2. Fetch or dynamically create the Agent record linked to this user
    let agent = await Agent.findOne({ email: req.user.email });
    if (!agent) {
      agent = await Agent.create({
        name: req.user.name,
        email: req.user.email,
        phone: '555-0100', // default template phone
        agency: 'Estate Premium Properties',
        bio: 'Premium real estate specialist.'
      });
    }

    // 3. Prepare property data
    const propertyData = { ...req.body };
    propertyData.agent = agent._id;

    // Parse address if passed as string
    if (typeof propertyData.address === 'string') {
      try {
        propertyData.address = JSON.parse(propertyData.address);
      } catch (e) {}
    }

    // Validate Country field
    if (!propertyData.address || !propertyData.address.country || propertyData.address.country.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Address country is required'
      });
    }

    // Parse location coordinates if passed as string
    if (typeof propertyData.location === 'string') {
      try {
        propertyData.location = JSON.parse(propertyData.location);
      } catch (e) {
        // default coordinates [lng, lat]
        propertyData.location = { type: 'Point', coordinates: [-80.19179, 25.76168] };
      }
    }

    // Resolve images
    let imagesList = [];
    if (req.files && req.files.images && req.files.images.length > 0) {
      imagesList = req.files.images.map(file => {
        return file.path && (file.path.startsWith('http://') || file.path.startsWith('https://'))
          ? file.path
          : `/uploads/${file.filename}`;
      });
    } else if (req.body.images) {
      imagesList = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    // Enforce 3 to 10 images limit
    if (imagesList.length < 3 || imagesList.length > 10) {
      return res.status(400).json({
        success: false,
        error: `Property listing requires between 3 and 10 images. You provided ${imagesList.length}.`
      });
    }
    propertyData.images = imagesList;

    // Handle uploaded brochure (PDF check)
    if (req.files && req.files.brochure && req.files.brochure.length > 0) {
      const brochureFile = req.files.brochure[0];
      if (brochureFile.mimetype !== 'application/pdf') {
        return res.status(400).json({
          success: false,
          error: 'Only PDF files are accepted for the brochure'
        });
      }
      propertyData.brochureUrl = brochureFile.path && (brochureFile.path.startsWith('http://') || brochureFile.path.startsWith('https://'))
        ? brochureFile.path
        : `/uploads/${brochureFile.filename}`;
    }

    // Parse amenities if passed as string
    if (typeof propertyData.amenities === 'string') {
      try {
        propertyData.amenities = JSON.parse(propertyData.amenities);
      } catch (e) {
        propertyData.amenities = propertyData.amenities.split(',').map(a => a.trim());
      }
    }

    // Create property in DB
    const property = await Property.create(propertyData);

    // Link listing in Agent array
    agent.listings.push(property._id);
    await agent.save();

    // Invalidate cached catalog queries
    propertyCache.invalidatePattern(/^props:/);

    res.status(201).json({
      success: true,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (Agent/Admin)
exports.updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    // Validate listing ownership (unless Admin)
    let userAgent = null;
    if (req.user.role !== 'admin') {
      userAgent = await Agent.findOne({ email: req.user.email });
      if (!userAgent || property.agent.toString() !== userAgent._id.toString()) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to update this listing'
        });
      }
    }

    // Parse address if passed as string/JSON
    let addressData = req.body.address;
    if (typeof addressData === 'string') {
      try {
        addressData = JSON.parse(addressData);
      } catch (e) {}
    }
    
    // Validate country if address is being updated
    if (addressData) {
      if (!addressData.country || addressData.country.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Address country is required'
        });
      }
      req.body.address = addressData;
    }

    // Parse coordinates if passed as string
    if (typeof req.body.location === 'string') {
      try {
        req.body.location = JSON.parse(req.body.location);
      } catch (e) {}
    }

    // Parse amenities if passed as string
    if (typeof req.body.amenities === 'string') {
      try {
        req.body.amenities = JSON.parse(req.body.amenities);
      } catch (e) {
        req.body.amenities = req.body.amenities.split(',').map(a => a.trim());
      }
    }

    // Resolve images
    let updatedImages = [];
    if (req.body.images) {
      updatedImages = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }
    
    if (req.files && req.files.images && req.files.images.length > 0) {
      const uploadedImageUrls = req.files.images.map(file => {
        return file.path && (file.path.startsWith('http://') || file.path.startsWith('https://'))
          ? file.path
          : `/uploads/${file.filename}`;
      });
      updatedImages = [...updatedImages, ...uploadedImageUrls];
    }

    // Enforce images boundaries
    if (updatedImages.length < 3 || updatedImages.length > 10) {
      return res.status(400).json({
        success: false,
        error: `Property listing requires between 3 and 10 images. Currently resolved: ${updatedImages.length}.`
      });
    }
    req.body.images = updatedImages;

    // Handle PDF Brochure update
    if (req.files && req.files.brochure && req.files.brochure.length > 0) {
      const brochureFile = req.files.brochure[0];
      if (brochureFile.mimetype !== 'application/pdf') {
        return res.status(400).json({
          success: false,
          error: 'Only PDF files are accepted for the brochure'
        });
      }
      req.body.brochureUrl = brochureFile.path && (brochureFile.path.startsWith('http://') || brochureFile.path.startsWith('https://'))
        ? brochureFile.path
        : `/uploads/${brochureFile.filename}`;
    }

    // Mass Assignment Defense: Delete immutable and sensitive ownership fields
    delete req.body.agent;
    delete req.body._id;
    delete req.body.createdAt;
    delete req.body.__v;

    // Only administrators are permitted to alter isFeatured or verification status
    if (req.user.role !== 'admin') {
      delete req.body.isFeatured;
      delete req.body.status;
    }

    // Atomic Conditional Update: Bind update query to ownership filter to eliminate TOCTOU race conditions
    const updateFilter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, agent: userAgent._id };

    property = await Property.findOneAndUpdate(updateFilter, req.body, {
      new: true,
      runValidators: true
    });

    // Invalidate cached catalog queries
    propertyCache.invalidatePattern(/^props:/);

    res.status(200).json({
      success: true,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Agent/Admin)
exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    // Validate listing ownership (unless Admin)
    const agent = await Agent.findOne({ email: req.user.email });
    if (req.user.role !== 'admin') {
      if (!agent || property.agent.toString() !== agent._id.toString()) {
        return res.status(401).json({
          success: false,
          error: 'Not authorized to delete this listing'
        });
      }
    }

    await Property.findByIdAndDelete(req.params.id);

    // Remove from agent listings list
    if (agent) {
      agent.listings = agent.listings.filter(
        id => id.toString() !== req.params.id.toString()
      );
      await agent.save();
    }

    // Cascade delete any favorites and inquiries linked to this property
    await Favorite.deleteMany({ property: req.params.id });
    await User.updateMany(
      { favorites: req.params.id },
      { $pull: { favorites: req.params.id } }
    );
    await Inquiry.deleteMany({ property: req.params.id });

    // Invalidate cached catalog queries
    propertyCache.invalidatePattern(/^props:/);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in agent's properties
// @route   GET /api/properties/mine
// @access  Private (Agent/Admin)
exports.getMyProperties = async (req, res, next) => {
  try {
    let agent = await Agent.findOne({ email: req.user.email });
    let properties = [];

    if (agent) {
      properties = await Property.find({
        $or: [
          { agent: agent._id },
          { _id: { $in: agent.listings || [] } }
        ]
      }).sort('-createdAt').populate('agent');
    }

    // Fallback: search by user ID or user email
    if (properties.length === 0) {
      properties = await Property.find({
        $or: [
          { agent: req.user.id },
          { 'agent.email': req.user.email }
        ]
      }).sort('-createdAt').populate('agent');
    }

    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties
    });
  } catch (err) {
    next(err);
  }
};
