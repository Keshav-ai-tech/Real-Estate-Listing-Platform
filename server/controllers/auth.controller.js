const User = require('../models/User');
const Agent = require('../models/Agent');
const Property = require('../models/Property');
const { sanitizeSocialPayload } = require('../utils/socialValidator');
const {
  isAdminAccountLocked,
  getLockoutRetryAfterSeconds,
  recordFailedAdminLogin,
  clearAdminLoginFailures
} = require('../utils/adminLockout');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      country,
      city,
      state,
      phone,
      agency,
      bio,
      yearsOfExperience,
      agentType,
      businessName,
      companyName,
      licenseNumber,
      taxId,
      panNumber,
      tradeLicense,
      specialization
    } = req.body;

    // Strict validation to prevent NoSQL injection & enforce password strength
    if (!name || !email || !password || typeof email !== 'string' || typeof password !== 'string' || typeof name !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Please provide valid name, email, and password strings'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    // Check if user exists
    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    // Determine role: strictly check if 'agent'
    const userRole = (role && String(role).toLowerCase() === 'agent') ? 'agent' : 'buyer';

    // Determine appropriate agency name based on structure
    let resolvedAgency = agency || 'Estate Luxury Group';
    if (userRole === 'agent') {
      if (agentType === 'business_owner' && businessName) {
        resolvedAgency = businessName.trim();
      } else if (agentType === 'broker' && companyName) {
        resolvedAgency = companyName.trim();
      } else if (agentType === 'freelancer') {
        resolvedAgency = businessName ? businessName.trim() : 'Independent Real Estate Consultant';
      }
    }

    // Create user
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      role: userRole,
      phone: phone || '',
      country: country || '',
      city: city || '',
      state: state || '',
      agentType: agentType || '',
      businessName: businessName || '',
      companyName: companyName || '',
      licenseNumber: licenseNumber || '',
      taxId: taxId || '',
      panNumber: panNumber || '',
      tradeLicense: tradeLicense || ''
    });

    let agentData = null;
    // If registered as an agent, create their Agent profile in Agent collection
    if (userRole === 'agent') {
      let agent = await Agent.findOne({ email: user.email });
      if (!agent) {
        agent = await Agent.create({
          name: user.name,
          email: user.email,
          phone: phone || user.phone || '555-0100',
          agency: resolvedAgency,
          bio: bio || (agentType === 'freelancer' ? 'Independent Luxury Real Estate Consultant' : 'Licensed Real Estate Professional'),
          yearsOfExperience: yearsOfExperience ? parseInt(yearsOfExperience, 10) : 1,
          photo: user.photo,
          agentType: agentType || 'broker',
          businessName: businessName || '',
          companyName: companyName || '',
          licenseNumber: licenseNumber || '',
          taxId: taxId || '',
          panNumber: panNumber || '',
          tradeLicense: tradeLicense || '',
          country: country || '',
          city: city || '',
          state: state || '',
          specialization: specialization || ''
        });
      }
      agentData = agent;
    }

    // Create token
    const token = user.getSignedJwtToken();

    // Set HttpOnly, SameSite=Strict cookie for enhanced XSS/session defense
    const cookieOptions = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    };

    res.status(201).cookie('token', token, cookieOptions).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        photo: user.photo || '',
        country: user.country,
        city: user.city,
        state: user.state,
        agency: agentData ? agentData.agency : undefined,
        agentType: agentData ? agentData.agentType : user.agentType,
        businessName: agentData ? agentData.businessName : user.businessName,
        companyName: agentData ? agentData.companyName : user.companyName,
        licenseNumber: agentData ? agentData.licenseNumber : user.licenseNumber,
        taxId: agentData ? agentData.taxId : user.taxId,
        panNumber: agentData ? agentData.panNumber : user.panNumber,
        tradeLicense: agentData ? agentData.tradeLicense : user.tradeLicense,
        bio: agentData ? agentData.bio : undefined,
        yearsOfExperience: agentData ? agentData.yearsOfExperience : undefined
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password strictly (prohibiting NoSQL object injection)
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email and password'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check for user
    const user = await User.findOne({ email: cleanEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Enforce 24-hour lockout if administrator account already exceeded 5 failed attempts
    if (user.role === 'admin' && isAdminAccountLocked(user)) {
      const retryAfter = getLockoutRetryAfterSeconds(user.lockUntil);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        success: false,
        error: 'Too many failed administrator login attempts. Account is locked for 24 hours. Please try again after 1 day.'
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      if (user.role === 'admin') {
        const lockState = await recordFailedAdminLogin(User, user);
        if (lockState.locked) {
          const retryAfter = getLockoutRetryAfterSeconds(lockState.lockUntil);
          res.setHeader('Retry-After', String(retryAfter));
          return res.status(429).json({
            success: false,
            error: 'Too many failed administrator login attempts (5 incorrect attempts). Account locked for 24 hours.'
          });
        }
      }
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Re-verify lock state after bcrypt comparison to prevent concurrent login race conditions
    if (user.role === 'admin') {
      const latestAdminState = await User.findById(user._id).select('role failedLoginAttempts lockUntil');
      if (isAdminAccountLocked(latestAdminState)) {
        const retryAfter = getLockoutRetryAfterSeconds(latestAdminState.lockUntil);
        res.setHeader('Retry-After', String(retryAfter));
        return res.status(429).json({
          success: false,
          error: 'Too many failed administrator login attempts. Account is locked for 24 hours. Please try again after 1 day.'
        });
      }
      await clearAdminLoginFailures(User, latestAdminState || user);
    }

    let agentData = null;
    // If agent, ensure linked Agent profile exists
    if (user.role === 'agent') {
      let agent = await Agent.findOne({ email: user.email });
      if (!agent) {
        agent = await Agent.create({
          name: user.name,
          email: user.email,
          phone: user.phone || '555-0100',
          agency: 'Estate Luxury Group',
          bio: 'Licensed Real Estate Professional',
          yearsOfExperience: 1,
          photo: user.photo
        });
      }
      agentData = agent;
    }

    // Create token
    const token = user.getSignedJwtToken();

    // Set HttpOnly, SameSite=Strict cookie for enhanced XSS/session defense
    const cookieOptions = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    };

    res.status(200).cookie('token', token, cookieOptions).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        photo: user.photo || '',
        country: user.country,
        city: user.city,
        state: user.state,
        agency: agentData ? agentData.agency : undefined,
        agentType: agentData ? agentData.agentType : user.agentType,
        businessName: agentData ? agentData.businessName : user.businessName,
        companyName: agentData ? agentData.companyName : user.companyName,
        licenseNumber: agentData ? agentData.licenseNumber : user.licenseNumber,
        taxId: agentData ? agentData.taxId : user.taxId,
        panNumber: agentData ? agentData.panNumber : user.panNumber,
        tradeLicense: agentData ? agentData.tradeLicense : user.tradeLicense,
        bio: agentData ? agentData.bio : undefined,
        yearsOfExperience: agentData ? agentData.yearsOfExperience : undefined
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    let userData = user.toObject();

    // Merge Agent details if user has agent role
    if (user.role === 'agent') {
      let agent = await Agent.findOne({ email: user.email });
      if (!agent) {
        agent = await Agent.create({
          name: user.name,
          email: user.email,
          phone: user.phone || '555-0100',
          agency: 'Estate Luxury Group',
          bio: 'Licensed Real Estate Professional',
          yearsOfExperience: 1,
          photo: user.photo
        });
      }
      userData.agency = agent.agency;
      userData.agentType = agent.agentType || user.agentType;
      userData.businessName = agent.businessName || user.businessName;
      userData.companyName = agent.companyName || user.companyName;
      userData.licenseNumber = agent.licenseNumber || user.licenseNumber;
      userData.taxId = agent.taxId || user.taxId;
      userData.panNumber = agent.panNumber || user.panNumber;
      userData.tradeLicense = agent.tradeLicense || user.tradeLicense;
      userData.bio = agent.bio;
      userData.yearsOfExperience = agent.yearsOfExperience;
      userData.website = agent.website || user.website || '';
      userData.portfolio = agent.portfolio || user.portfolio || '';
      userData.socialMedia = agent.socialMedia || user.socialMedia || {};
    } else {
      userData.website = user.website || '';
      userData.portfolio = user.portfolio || '';
      userData.socialMedia = user.socialMedia || {};
    }

    res.status(200).json({
      success: true,
      data: userData
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const oldEmail = user.email;

    // Update User details with strict string type enforcement
    if (req.body.name && typeof req.body.name === 'string') user.name = req.body.name.trim();
    if (req.body.email && typeof req.body.email === 'string') user.email = req.body.email.trim().toLowerCase();
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim();
    if (req.body.country) user.country = String(req.body.country).trim();
    if (req.body.city) user.city = req.body.city;
    if (req.body.state) user.state = req.body.state;
    if (req.body.agentType) user.agentType = req.body.agentType;
    if (req.body.businessName) user.businessName = req.body.businessName;
    if (req.body.companyName) user.companyName = req.body.companyName;
    if (req.body.licenseNumber) user.licenseNumber = req.body.licenseNumber;
    if (req.body.taxId) user.taxId = req.body.taxId;
    if (req.body.panNumber) user.panNumber = req.body.panNumber;
    if (req.body.tradeLicense) user.tradeLicense = req.body.tradeLicense;

    // Sanitize and update website, portfolio, and social media links
    const socialPayload = sanitizeSocialPayload(req.body);
    if (req.body.website !== undefined) user.website = socialPayload.website;
    if (req.body.portfolio !== undefined) user.portfolio = socialPayload.portfolio;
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
      user.socialMedia = {
        ...(user.socialMedia?.toObject ? user.socialMedia.toObject() : (user.socialMedia || {})),
        ...socialPayload.socialMedia
      };
    }

    // Allow upgrading role if requested (e.g. buyer -> agent)
    if (req.body.role && (req.body.role === 'agent' || req.body.role === 'buyer')) {
      user.role = req.body.role;
    }

    // Set avatar photo URL if uploaded via Multer
    if (req.file) {
      user.photo = req.file.path || `/uploads/${req.file.filename}`;
    } else if (req.body.photo) {
      user.photo = req.body.photo;
    }

    await user.save();

    // Sync Agent profile in parallel if user has agent role
    let agentData = null;
    if (user.role === 'agent') {
      let agent = await Agent.findOne({ email: oldEmail });
      if (!agent) {
        agent = new Agent({
          email: user.email,
          name: user.name,
          phone: user.phone || '555-0100',
          agency: req.body.agency || 'Estate Luxury Group'
        });
      }
      agent.name = user.name;
      agent.email = user.email;
      agent.phone = user.phone || agent.phone;
      agent.photo = user.photo;
      if (req.body.agency) agent.agency = req.body.agency;
      if (req.body.agentType) agent.agentType = req.body.agentType;
      if (req.body.businessName) agent.businessName = req.body.businessName;
      if (req.body.companyName) agent.companyName = req.body.companyName;
      if (req.body.licenseNumber) agent.licenseNumber = req.body.licenseNumber;
      if (req.body.taxId) agent.taxId = req.body.taxId;
      if (req.body.panNumber) agent.panNumber = req.body.panNumber;
      if (req.body.tradeLicense) agent.tradeLicense = req.body.tradeLicense;
      if (req.body.country) agent.country = req.body.country;
      if (req.body.city) agent.city = req.body.city;
      if (req.body.state) agent.state = req.body.state;
      agent.bio = req.body.bio !== undefined ? req.body.bio : agent.bio;
      agent.yearsOfExperience = req.body.yearsOfExperience !== undefined ? parseInt(req.body.yearsOfExperience, 10) : agent.yearsOfExperience;
      if (user.website !== undefined) agent.website = user.website;
      if (user.portfolio !== undefined) agent.portfolio = user.portfolio;
      if (user.socialMedia !== undefined) agent.socialMedia = user.socialMedia;
      
      await agent.save();
      agentData = agent;
    }

    let returnData = user.toObject();
    returnData.website = user.website || '';
    returnData.portfolio = user.portfolio || '';
    returnData.socialMedia = user.socialMedia || {};

    if (agentData) {
      returnData.agency = agentData.agency;
      returnData.agentType = agentData.agentType;
      returnData.businessName = agentData.businessName;
      returnData.companyName = agentData.companyName;
      returnData.licenseNumber = agentData.licenseNumber;
      returnData.taxId = agentData.taxId;
      returnData.panNumber = agentData.panNumber;
      returnData.tradeLicense = agentData.tradeLicense;
      returnData.bio = agentData.bio;
      returnData.yearsOfExperience = agentData.yearsOfExperience;
      returnData.website = agentData.website || user.website || '';
      returnData.portfolio = agentData.portfolio || user.portfolio || '';
      returnData.socialMedia = agentData.socialMedia || user.socialMedia || {};
    }

    res.status(200).json({
      success: true,
      data: returnData
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user password
// @route   PUT /api/auth/password
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both current and new passwords'
      });
    }

    // Get user and select password hash explicitly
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

    // Set new password (will be hashed automatically by pre-save hook)
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete current logged in user account
// @route   DELETE /api/auth/me
// @access  Private
exports.deleteAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Clean up Agent profile and property listings if agent role
    if (user.role === 'agent') {
      const agent = await Agent.findOne({ email: user.email });
      if (agent) {
        // Delete all properties listed by this agent
        await Property.deleteMany({ _id: { $in: agent.listings } });
        // Delete agent record
        await agent.deleteOne();
      }
    }

    // Delete user record
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Public
exports.logout = async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully'
  });
};
