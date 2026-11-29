const User = require('../models/User');
const Agent = require('../models/Agent');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const Favorite = require('../models/Favorite');
const { sanitizeSocialPayload } = require('../utils/socialValidator');

// Helper to escape regex metacharacters and eliminate ReDoS
function escapeRegex(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// @desc    Get complete platform statistics for Admin Dashboard
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalBuyers,
      totalAgentsUser,
      totalAdmins,
      totalProperties,
      forSaleCount,
      forRentCount,
      totalAgents,
      pendingAgentsCount,
      approvedAgentsCount,
      rejectedAgentsCount,
      totalInquiries,
      newInquiriesCount,
      generalInquiriesCount,
      propertyInquiriesCount,
      newsletterInquiriesCount,
      recentUsers,
      recentInquiries,
      recentAgents
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'agent' }),
      User.countDocuments({ role: 'admin' }),
      Property.countDocuments(),
      Property.countDocuments({ type: 'sale' }),
      Property.countDocuments({ type: 'rent' }),
      Agent.countDocuments(),
      Agent.countDocuments({ status: 'pending' }),
      Agent.countDocuments({ status: { $in: ['approved', undefined, null] } }),
      Agent.countDocuments({ status: 'rejected' }),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'new' }),
      Inquiry.countDocuments({ inquiryType: 'general' }),
      Inquiry.countDocuments({ inquiryType: 'property' }),
      Inquiry.countDocuments({ inquiryType: 'newsletter' }),
      User.find().select('-password').sort('-createdAt').limit(5),
      Inquiry.find().populate({ path: 'property', select: 'title price type images' }).sort('-createdAt').limit(6),
      Agent.find().sort('-createdAt').limit(5)
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          buyers: totalBuyers,
          agents: totalAgentsUser,
          admins: totalAdmins
        },
        properties: {
          total: totalProperties,
          forSale: forSaleCount,
          forRent: forRentCount
        },
        agents: {
          total: totalAgents,
          pending: pendingAgentsCount,
          approved: approvedAgentsCount,
          rejected: rejectedAgentsCount
        },
        inquiries: {
          total: totalInquiries,
          newCount: newInquiriesCount,
          general: generalInquiriesCount,
          property: propertyInquiriesCount,
          newsletter: newsletterInquiriesCount
        },
        recentUsers,
        recentInquiries,
        recentAgents
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all agents with status filtering and search
// @route   GET /api/admin/agents
// @access  Private (Admin)
exports.getAllAgents = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      if (status === 'approved') {
        filter.$or = [{ status: 'approved' }, { status: { $exists: false } }];
      } else {
        filter.status = status;
      }
    }

    if (search && search.trim() !== '') {
      const q = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { agency: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } }
      ];
    }

    const agents = await Agent.find(filter)
      .populate({ path: 'listings', select: 'title price type images' })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: agents.length,
      data: agents
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve, Reject, or Suspend Agent
// @route   PUT /api/admin/agents/:id/status
// @access  Private (Admin)
exports.updateAgentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be pending, approved, rejected, or suspended.'
      });
    }

    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent profile not found'
      });
    }

    agent.status = status;
    await agent.save();

    res.status(200).json({
      success: true,
      message: `Agent ${agent.name} status updated to ${status}`,
      data: agent
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create / Add New Agent as Admin
// @route   POST /api/admin/agents
// @access  Private (Admin)
exports.createAgent = async (req, res, next) => {
  try {
    let {
      name,
      email,
      phone,
      agency,
      bio,
      yearsOfExperience,
      photo,
      status,
      password,
      country,
      state,
      city,
      agentType,
      businessName,
      companyName,
      licenseNumber,
      taxId,
      panNumber,
      tradeLicense,
      specialization
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Agent name and email are required'
      });
    }

    email = email.trim().toLowerCase();
    name = name.trim();

    // Check if Agent with this email already exists
    const existingAgent = await Agent.findOne({ email });
    if (existingAgent) {
      return res.status(400).json({
        success: false,
        error: 'An agent profile with this email address already exists'
      });
    }

    // Process uploaded photo file if present
    if (req.file) {
      if (req.file.path && (req.file.path.startsWith('http://') || req.file.path.startsWith('https://'))) {
        photo = req.file.path;
      } else if (req.file.filename) {
        photo = `/uploads/${req.file.filename}`;
      }
    }

    const agentPhoto = photo || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80';

    // Determine agency
    let resolvedAgency = agency ? agency.trim() : 'Estate Luxury Group';
    if (agentType === 'business_owner' && businessName) resolvedAgency = businessName.trim();
    else if (agentType === 'broker' && companyName) resolvedAgency = companyName.trim();
    else if (agentType === 'freelancer' && businessName) resolvedAgency = businessName.trim();

    // Sanitize social payload
    const socialData = sanitizeSocialPayload(req.body);

    // Create the Agent profile
    const newAgent = await Agent.create({
      name,
      email,
      phone: phone ? phone.trim() : '+1 (555) 0123',
      agency: resolvedAgency,
      bio: bio ? bio.trim() : 'Certified Estate Luxury Real Estate Specialist',
      yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : 3,
      photo: agentPhoto,
      status: status || 'approved',
      agentType: agentType || 'broker',
      businessName: businessName || '',
      companyName: companyName || '',
      licenseNumber: licenseNumber || '',
      taxId: taxId || '',
      panNumber: panNumber || '',
      tradeLicense: tradeLicense || '',
      country: country || '',
      state: state || '',
      city: city || '',
      specialization: specialization || '',
      website: socialData.website,
      portfolio: socialData.portfolio,
      socialMedia: socialData.socialMedia
    });

    // Also ensure or create a User login account with role 'agent'
    let user = await User.findOne({ email });
    if (user) {
      user.role = 'agent';
      user.name = name;
      user.phone = newAgent.phone;
      user.photo = agentPhoto;
      if (status === 'suspended') user.status = 'suspended';
      else user.status = 'active';
      if (country) user.country = country;
      if (state) user.state = state;
      if (city) user.city = city;
      if (agentType) user.agentType = agentType;
      if (businessName) user.businessName = businessName;
      if (companyName) user.companyName = companyName;
      if (licenseNumber) user.licenseNumber = licenseNumber;
      if (taxId) user.taxId = taxId;
      if (panNumber) user.panNumber = panNumber;
      if (tradeLicense) user.tradeLicense = tradeLicense;
      await user.save();
    } else {
      await User.create({
        name,
        email,
        password: password || 'agent@123',
        role: 'agent',
        status: status === 'suspended' ? 'suspended' : 'active',
        phone: newAgent.phone,
        photo: agentPhoto,
        country: country || 'United States',
        state: state || 'New York',
        city: city || 'New York',
        agentType: agentType || '',
        businessName: businessName || '',
        companyName: companyName || '',
        licenseNumber: licenseNumber || '',
        taxId: taxId || '',
        panNumber: panNumber || '',
        tradeLicense: tradeLicense || ''
      });
    }

    res.status(201).json({
      success: true,
      message: `Agent ${name} added successfully!`,
      data: newAgent
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Edit and Customize Agent Profile
// @route   PUT /api/admin/agents/:id
// @access  Private (Admin)
exports.updateAgentProfile = async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent profile not found'
      });
    }

    let {
      name,
      email,
      phone,
      agency,
      bio,
      yearsOfExperience,
      photo,
      status,
      agentType,
      businessName,
      companyName,
      licenseNumber,
      taxId,
      panNumber,
      tradeLicense
    } = req.body;

    // Process uploaded photo file if present
    if (req.file) {
      if (req.file.path && (req.file.path.startsWith('http://') || req.file.path.startsWith('https://'))) {
        photo = req.file.path;
      } else if (req.file.filename) {
        photo = `/uploads/${req.file.filename}`;
      }
    }

    if (name) agent.name = name.trim();
    if (phone) agent.phone = phone.trim();
    if (agency) agent.agency = agency.trim();
    if (bio !== undefined) agent.bio = bio;
    if (yearsOfExperience !== undefined) agent.yearsOfExperience = Number(yearsOfExperience);
    if (photo) agent.photo = photo;
    if (status) agent.status = status;
    if (agentType) agent.agentType = agentType;
    if (businessName !== undefined) agent.businessName = businessName;
    if (companyName !== undefined) agent.companyName = companyName;
    if (licenseNumber !== undefined) agent.licenseNumber = licenseNumber;
    if (taxId !== undefined) agent.taxId = taxId;
    if (panNumber !== undefined) agent.panNumber = panNumber;
    if (tradeLicense !== undefined) agent.tradeLicense = tradeLicense;

    // Sanitize and save social & online links
    const socialData = sanitizeSocialPayload(req.body);
    if (req.body.website !== undefined) agent.website = socialData.website;
    if (req.body.portfolio !== undefined) agent.portfolio = socialData.portfolio;
    if (
      req.body.socialMedia !== undefined ||
      req.body.social !== undefined ||
      req.body.instagram !== undefined ||
      req.body.twitter !== undefined ||
      req.body.x !== undefined ||
      req.body.linkedin !== undefined ||
      req.body.facebook !== undefined ||
      req.body.youtube !== undefined
    ) {
      agent.socialMedia = {
        ...(agent.socialMedia?.toObject ? agent.socialMedia.toObject() : (agent.socialMedia || {})),
        ...socialData.socialMedia
      };
    }

    await agent.save();

    // Sync corresponding user record if exists
    if (agent.email) {
      await User.findOneAndUpdate(
        { email: agent.email },
        {
          name: agent.name,
          phone: agent.phone,
          photo: agent.photo,
          agentType: agent.agentType,
          businessName: agent.businessName,
          companyName: agent.companyName,
          licenseNumber: agent.licenseNumber,
          taxId: agent.taxId,
          panNumber: agent.panNumber,
          tradeLicense: agent.tradeLicense,
          website: agent.website,
          portfolio: agent.portfolio,
          socialMedia: agent.socialMedia
        }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Agent profile updated successfully',
      data: agent
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete agent profile, associated listings, and user login from MongoDB
// @route   DELETE /api/admin/agents/:id
// @access  Private (Admin)
exports.deleteAgent = async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent profile not found'
      });
    }

    // Find all properties authored or linked to this agent
    const agentProperties = await Property.find({
      $or: [
        { agent: agent._id },
        { _id: { $in: agent.listings || [] } }
      ]
    });
    const propertyIds = agentProperties.map(p => p._id);

    // Cascade delete property favorites, inquiries, and property documents from MongoDB Atlas
    if (propertyIds.length > 0) {
      await Favorite.deleteMany({ property: { $in: propertyIds } });
      await User.updateMany(
        { favorites: { $in: propertyIds } },
        { $pull: { favorites: { $in: propertyIds } } }
      );
      await Inquiry.deleteMany({ property: { $in: propertyIds } });
      await Property.deleteMany({ _id: { $in: propertyIds } });
    }

    // Also remove the associated agent login user account if exists
    if (agent.email) {
      await User.deleteOne({ email: agent.email.toLowerCase() });
    }

    // Permanently remove the agent profile from MongoDB Atlas
    await agent.deleteOne();

    res.status(200).json({
      success: true,
      message: `Agent ${agent.name} and all associated listings permanently deleted from database`
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all registered users with role filter and search
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== 'all') {
      filter.role = role;
    }

    if (search && search.trim() !== '') {
      const q = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
        { country: { $regex: q, $options: 'i' } }
      ];
    }

    const users = await User.find(filter).select('-password').sort('-createdAt');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user details or role
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const { name, email, phone, role, status, country, state, city } = req.body;

    if (name) user.name = name.trim();
    if (email) user.email = email.trim();
    if (phone !== undefined) user.phone = phone;
    if (role) user.role = role;
    if (status) user.status = status;
    if (country !== undefined) user.country = country;
    if (state !== undefined) user.state = state;
    if (city !== undefined) user.city = city;

    await user.save();

    // If role promoted to agent, ensure Agent document exists
    if (role === 'agent') {
      let agent = await Agent.findOne({ email: user.email });
      if (!agent) {
        await Agent.create({
          name: user.name,
          email: user.email,
          phone: user.phone || '555-0100',
          agency: 'Estate Luxury Group',
          bio: 'Certified Agent',
          status: 'approved'
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'User details updated successfully',
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user account
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own administrator account'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Clean up Agent profile if applicable
    if (user.role === 'agent') {
      const agent = await Agent.findOne({ email: user.email });
      if (agent) {
        const agentProperties = await Property.find({
          $or: [
            { agent: agent._id },
            { _id: { $in: agent.listings || [] } }
          ]
        });
        const propertyIds = agentProperties.map(p => p._id);
        if (propertyIds.length > 0) {
          await Favorite.deleteMany({ property: { $in: propertyIds } });
          await User.updateMany(
            { favorites: { $in: propertyIds } },
            { $pull: { favorites: { $in: propertyIds } } }
          );
          await Inquiry.deleteMany({ property: { $in: propertyIds } });
          await Property.deleteMany({ _id: { $in: propertyIds } });
        }
        await agent.deleteOne();
      }
    }

    // Clean up favorites and inquiries authored by this user
    await Favorite.deleteMany({ user: user._id });
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User account and associated data removed successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Change Administrator Password from Admin Dashboard
// @route   PUT /api/admin/password
// @access  Private (Admin)
exports.changeAdminPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both current and new passwords'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters long'
      });
    }

    // Select password hash explicitly
    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    // Assign new password (will be automatically hashed by pre-save hook)
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Administrator password updated successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all properties for moderation
// @route   GET /api/admin/properties
// @access  Private (Admin)
exports.getAllProperties = async (req, res, next) => {
  try {
    const { search, type, featured } = req.query;
    const filter = {};

    if (type && type !== 'all') filter.type = type;
    if (featured !== undefined && featured !== '') filter.featured = featured === 'true';

    if (search && search.trim() !== '') {
      const q = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { 'address.city': { $regex: q, $options: 'i' } },
        { 'address.country': { $regex: q, $options: 'i' } }
      ];
    }

    const properties = await Property.find(filter)
      .populate({ path: 'agent', select: 'name email agency phone photo status' })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle property featured state
// @route   PUT /api/admin/properties/:id/featured
// @access  Private (Admin)
exports.togglePropertyFeatured = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    property.featured = !property.featured;
    await property.save();

    res.status(200).json({
      success: true,
      message: `Property ${property.title} featured status is now ${property.featured}`,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete property as admin
// @route   DELETE /api/admin/properties/:id
// @access  Private (Admin)
exports.deletePropertyAdmin = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    if (property.agent) {
      await Agent.findByIdAndUpdate(property.agent, {
        $pull: { listings: property._id }
      });
    }

    // Cascade delete any favorites and inquiries linked to this property
    await Favorite.deleteMany({ property: property._id });
    await User.updateMany(
      { favorites: property._id },
      { $pull: { favorites: property._id } }
    );
    await Inquiry.deleteMany({ property: property._id });

    await property.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Property removed by administrator'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Admin Profile & Upload Photo
// @route   PUT /api/admin/profile
// @access  Private (Admin)
exports.updateAdminProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Administrator account not found'
      });
    }

    let { name, phone, country, state, city, photo } = req.body;

    // Process uploaded photo file if present
    if (req.file) {
      if (req.file.path && (req.file.path.startsWith('http://') || req.file.path.startsWith('https://'))) {
        photo = req.file.path;
      } else if (req.file.filename) {
        photo = `/uploads/${req.file.filename}`;
      }
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (photo) user.photo = photo;
    if (country !== undefined) user.country = country;
    if (state !== undefined) user.state = state;
    if (city !== undefined) user.city = city;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Admin profile and photo updated successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        photo: user.photo,
        phone: user.phone,
        country: user.country,
        state: user.state,
        city: user.city
      }
    });
  } catch (err) {
    next(err);
  }
};

