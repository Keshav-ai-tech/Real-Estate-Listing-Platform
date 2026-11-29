const SiteSettings = require('../models/SiteSettings');
const { settingsCache } = require('../utils/cache');

// Helper to sanitize incoming settings strings and eliminate XSS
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

// @desc    Get public site settings (contact email, phone, address, office hours, etc.)
// @route   GET /api/settings
// @access  Public
exports.getSiteSettings = async (req, res, next) => {
  try {
    const cached = settingsCache.get('siteSettings');
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      return res.status(200).json({
        success: true,
        data: cached
      });
    }

    let settings = await SiteSettings.findOne().lean();
    if (!settings) {
      settings = await SiteSettings.create({});
    }

    settingsCache.set('siteSettings', settings);
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update basic site details from admin dashboard
// @route   PUT /api/admin/settings or PUT /api/settings
// @access  Private (Admin)
exports.updateSiteSettings = async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = new SiteSettings();
    }

    const {
      siteName,
      tagline,
      email,
      phone,
      address,
      officeHours,
      city,
      state,
      country
    } = req.body;

    if (siteName !== undefined) settings.siteName = sanitizeText(siteName);
    if (tagline !== undefined) settings.tagline = sanitizeText(tagline);
    if (email !== undefined) settings.email = sanitizeText(email);
    if (phone !== undefined) settings.phone = sanitizeText(phone);
    if (address !== undefined) settings.address = sanitizeText(address);
    if (officeHours !== undefined) settings.officeHours = sanitizeText(officeHours);
    if (city !== undefined) settings.city = sanitizeText(city);
    if (state !== undefined) settings.state = sanitizeText(state);
    if (country !== undefined) settings.country = sanitizeText(country);

    await settings.save();

    // Invalidate settings cache
    settingsCache.clear();

    res.status(200).json({
      success: true,
      message: 'Site details and public contact info updated successfully',
      data: settings
    });
  } catch (err) {
    next(err);
  }
};

