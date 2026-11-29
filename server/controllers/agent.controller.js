const mongoose = require('mongoose');
const Agent = require('../models/Agent');
const Property = require('../models/Property');

// Standard verified mock agents fallback ensuring 100% resilience
const MOCK_AGENTS = [
  {
    _id: 'agent-1',
    id: 'agent-1',
    name: 'Alexandra Vance',
    email: 'alexandra.vance@estate.com',
    phone: '+1 (310) 555-0101',
    agency: 'Estate Premium Partners',
    bio: 'Alexandra Vance is a top-producing broker with over 15 years of experience in the luxury residential market, specializing in Beverly Hills and Malibu beachfront estates.',
    yearsOfExperience: 15,
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    website: 'https://alexandravance.estate',
    portfolio: 'https://alexandravance.estate/portfolio',
    socialMedia: {
      instagram: 'https://instagram.com/alexandra_vance_estate',
      twitter: 'https://x.com/alexandravance',
      linkedin: 'https://www.linkedin.com/in/alexandravance-luxury',
      facebook: 'https://facebook.com/alexandravance.realestate',
      youtube: 'https://youtube.com/@alexandravanceluxury'
    },
    status: 'approved'
  },
  {
    _id: 'agent-2',
    id: 'agent-2',
    name: 'Marcus Sterling',
    email: 'marcus.sterling@estate.com',
    phone: '+1 (212) 555-0102',
    agency: 'Estate Manhattan Group',
    bio: 'Marcus focuses on luxury high-rise penthouses and historic townhouses in Manhattan. He has closed over $500M in lifetime sales.',
    yearsOfExperience: 12,
    photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    website: 'https://marcussterling.estate',
    portfolio: 'https://marcussterling.estate/penthouses',
    socialMedia: {
      instagram: 'https://instagram.com/marcus_sterling_nyc',
      twitter: 'https://x.com/marcus_sterling',
      linkedin: 'https://www.linkedin.com/in/marcussterling-realestate'
    },
    status: 'approved'
  },
  {
    _id: 'agent-3',
    id: 'agent-3',
    name: 'Julienne Brooks',
    email: 'julienne.brooks@estate.com',
    phone: '+971 4 555-0103',
    agency: 'Estate Dubai International',
    bio: 'Specializing in ultra-luxury waterfront villas in Palm Jumeirah and private golf retreats in Emirates Hills.',
    yearsOfExperience: 9,
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    website: 'https://juliennebrooks.ae',
    portfolio: 'https://juliennebrooks.ae/villas',
    socialMedia: {
      instagram: 'https://instagram.com/julienne_dubai_luxury',
      linkedin: 'https://www.linkedin.com/in/juliennebrooks'
    },
    status: 'approved'
  },
  {
    _id: 'agent-4',
    id: 'agent-4',
    name: 'David Chen',
    email: 'david.chen@estate.com',
    phone: '+44 20 7946 0104',
    agency: 'Estate London Elite',
    bio: 'David manages real estate portfolios, historic mews, and premier residences across Mayfair, Chelsea, and Belgravia.',
    yearsOfExperience: 14,
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    website: 'https://davidchen.co.uk',
    portfolio: 'https://davidchen.co.uk/portfolio',
    socialMedia: {
      instagram: 'https://instagram.com/davidchen_mayfair',
      linkedin: 'https://www.linkedin.com/in/davidchen-london'
    },
    status: 'approved'
  },
  {
    _id: 'agent-5',
    id: 'agent-5',
    name: 'Sophia Martinez',
    email: 'sophia.martinez@estate.com',
    phone: '+1 (305) 555-0105',
    agency: 'Estate Miami Waterfront',
    bio: 'Sophia is a Miami native specializing in high-end waterfront mansions in Biscayne Bay, Star Island, and Key Biscayne.',
    yearsOfExperience: 8,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    website: 'https://sophiamartinez.estate',
    socialMedia: {
      instagram: 'https://instagram.com/sophia_miami_luxury',
      twitter: 'https://x.com/sophiamiami'
    },
    status: 'approved'
  },
  {
    _id: 'agent-6',
    id: 'agent-6',
    name: 'Raymond Shaw',
    email: 'raymond.shaw@estate.com',
    phone: '+1 (415) 555-0106',
    agency: 'Commercial & Luxury Director',
    bio: 'Raymond brings two decades of institutional commercial and high-net-worth estate representation across prime metropolitan centers.',
    yearsOfExperience: 18,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    website: 'https://raymondshaw.com',
    socialMedia: {
      linkedin: 'https://www.linkedin.com/in/raymondshaw-commercial'
    },
    status: 'approved'
  }
];

// Helper to neutralize regex metacharacters and eliminate ReDoS
function escapeRegex(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// @desc    Get all agents
// @route   GET /api/agents
// @access  Public
exports.getAgents = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 12;

    // Only return approved agents in public directory / homepage
    let agents = await Agent.find({
      $or: [
        { status: 'approved' },
        { status: { $exists: false } }
      ]
    })
      .populate({
        path: 'listings',
        select: 'title price type propertyType bedrooms bathrooms areaSqft images address'
      })
      .limit(limit);

    // If database has no agents yet, fallback to MOCK_AGENTS
    if (!agents || agents.length === 0) {
      agents = MOCK_AGENTS.slice(0, limit);
    }

    res.status(200).json({
      success: true,
      count: agents.length,
      data: agents
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single agent details with their listings
// @route   GET /api/agents/:id
// @access  Public
exports.getAgent = async (req, res, next) => {
  try {
    const target = req.params.id;
    let agent = null;

    // 1. Search by MongoDB ObjectId if valid
    if (mongoose.Types.ObjectId.isValid(target)) {
      agent = await Agent.findById(target).populate({
        path: 'listings',
        select: 'title price type propertyType bedrooms bathrooms areaSqft images address brochureUrl'
      });
    }

    // 2. Search by email if not found
    if (!agent) {
      agent = await Agent.findOne({ email: target }).populate({
        path: 'listings',
        select: 'title price type propertyType bedrooms bathrooms areaSqft images address brochureUrl'
      });
    }

    // 3. Search by name or slug with safe regex
    if (!agent) {
      const nameQuery = escapeRegex(target.replace(/-/g, ' '));
      agent = await Agent.findOne({ name: new RegExp('^' + nameQuery + '$', 'i') }).populate({
        path: 'listings',
        select: 'title price type propertyType bedrooms bathrooms areaSqft images address brochureUrl'
      });
    }

    // 4. Fallback to mock agents if matching ID, email, or name
    if (!agent) {
      const mock = MOCK_AGENTS.find(
        a => a._id === target || a.id === target || a.email.toLowerCase() === target.toLowerCase() || a.name.toLowerCase() === target.toLowerCase()
      );
      if (mock) {
        agent = { ...mock };
      }
    }

    // If still not found, check first mock agent as safe fallback
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent profile not found'
      });
    }

    // 5. Query active listings for this agent
    const agentId = agent._id || agent.id;
    let listings = [];
    if (mongoose.Types.ObjectId.isValid(agentId)) {
      listings = await Property.find({
        $or: [
          { agent: agentId },
          { _id: { $in: agent.listings || [] } }
        ]
      }).sort('-createdAt');
    }

    const agentData = typeof agent.toObject === 'function' ? agent.toObject() : { ...agent };
    agentData.listings = listings;

    res.status(200).json({
      success: true,
      data: agentData
    });
  } catch (err) {
    next(err);
  }
};
