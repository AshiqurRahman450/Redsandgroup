const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

const { sequelize, User, Property, Inquiry } = require('./models');
const {
  authenticateJWT,
  authorizeRole,
  inquiryLimiter,
  authLimiter,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET
} = require('./middleware');

// Helper to generate access token
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    ACCESS_TOKEN_SECRET,
    { expiresIn: '15m' }
  );
};

// Helper to generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    REFRESH_TOKEN_SECRET,
    { expiresIn: '7d' }
  );
};

// ==========================================
// 1. AUTHENTICATION MODULE ROUTES
// ==========================================

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (owner or buyer)
 * @access  Public
 */
router.post('/auth/register', authLimiter, async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (role && !['owner', 'buyer'].includes(role)) {
      return res.status(400).json({ message: "Role must be either 'owner' or 'buyer'." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: role || 'buyer'
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(201).json({
      message: 'User registered successfully.',
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Log in a user
 * @access  Public
 */
router.post('/auth/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Logged in successfully.',
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token using HTTP-only refresh token cookie
 * @access  Public
 */
router.post('/auth/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token is missing.' });
    }

    jwt.verify(refreshToken, REFRESH_TOKEN_SECRET, async (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: 'Refresh token is invalid or expired.' });
      }

      const user = await User.findByPk(decoded.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }

      const newAccessToken = generateAccessToken(user);
      res.json({ accessToken: newAccessToken });
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Log out a user & clear refresh cookies
 * @access  Public
 */
router.post('/auth/logout', (req, res) => {
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully.' });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user details
 * @access  Private
 */
router.get('/auth/me', authenticateJWT, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'name', 'email', 'role', 'createdAt']
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// 2. PROPERTY LISTING MODULE ROUTES
// ==========================================

/**
 * @route   GET /api/properties
 * @desc    Search and filter properties with pagination (Supports 50k+ records)
 * @access  Public
 */
router.get('/properties', async (req, res, next) => {
  try {
    const {
      city,
      propertyType,
      minPrice,
      maxPrice,
      bedrooms,
      sortBy,
      page = 1,
      limit = 12,
      ownerId
    } = req.query;

    const whereClause = {};

    if (ownerId) {
      whereClause.ownerId = parseInt(ownerId, 10);
    }

    // Filter by City (Case insensitive prefix search)
    if (city) {
      whereClause.city = {
        [Op.iLike]: `%${city}%` // iLike is optimized under pg indexes for search
      };
    }

    // Filter by Property Type
    if (propertyType) {
      whereClause.propertyType = propertyType;
    }

    // Filter by Bedrooms count
    if (bedrooms) {
      whereClause.bedrooms = parseInt(bedrooms, 10);
    }

    // Filter by Price range (Budget)
    if (minPrice || maxPrice) {
      whereClause.price = {};
      if (minPrice) {
        whereClause.price[Op.gte] = parseFloat(minPrice);
      }
      if (maxPrice) {
        whereClause.price[Op.lte] = parseFloat(maxPrice);
      }
    }

    // Pagination setup
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const offsetNum = (pageNum - 1) * limitNum;

    // Sorting options
    let orderClause = [['createdAt', 'DESC']]; // default sorting
    if (sortBy === 'price_asc') {
      orderClause = [['price', 'ASC']];
    } else if (sortBy === 'price_desc') {
      orderClause = [['price', 'DESC']];
    } else if (sortBy === 'bedrooms_desc') {
      orderClause = [['bedrooms', 'DESC']];
    }

    // Perform query optimized with index usage
    const { count, rows } = await Property.findAndCountAll({
      where: whereClause,
      order: orderClause,
      limit: limitNum,
      offset: offsetNum,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({
      properties: rows,
      totalItems: count,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/properties/:id
 * @desc    Get single property details (supports SEO SSR data fetch)
 * @access  Public
 */
router.get('/properties/:id', async (req, res, next) => {
  try {
    const property = await Property.findByPk(req.targetId || req.params.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    res.json(property);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/properties/:id/similar
 * @desc    Get similar property recommendations (Similarity Algorithm)
 * @access  Public
 */
router.get('/properties/:id/similar', async (req, res, next) => {
  try {
    const propertyId = parseInt(req.params.id, 10);
    const targetProperty = await Property.findByPk(propertyId);

    if (!targetProperty) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    const { city, propertyType, price, bedrooms } = targetProperty;
    
    // Similarity Algorithm matches:
    // 1. Same City
    // 2. Same Property Type
    // 3. Price within +/- 20% range
    // 4. Excludes current property
    const minPriceRange = price * 0.8;
    const maxPriceRange = price * 1.2;

    const similarProperties = await Property.findAll({
      where: {
        id: { [Op.ne]: propertyId },
        city,
        propertyType,
        price: {
          [Op.between]: [minPriceRange, maxPriceRange]
        }
      },
      limit: 5,
      // Order dynamically to sort by absolute closeness in price
      order: [
        [sequelize.literal(`ABS(price - ${price})`), 'ASC'],
        [sequelize.literal(`ABS(bedrooms - ${bedrooms})`), 'ASC']
      ]
    });

    res.json(similarProperties);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/properties
 * @desc    Create a property listing (Owners only)
 * @access  Private
 */
router.post('/properties', authenticateJWT, authorizeRole('owner'), async (req, res, next) => {
  try {
    const {
      title,
      description,
      price,
      propertyType,
      bedrooms,
      bathrooms,
      area,
      city,
      location,
      images
    } = req.body;

    // Simple Validation
    if (!title || !description || !price || !propertyType || !bedrooms || !bathrooms || !area || !city || !location) {
      return res.status(400).json({ message: 'All listing fields are required.' });
    }

    const property = await Property.create({
      title,
      description,
      price: parseFloat(price),
      propertyType,
      bedrooms: parseInt(bedrooms, 10),
      bathrooms: parseInt(bathrooms, 10),
      area: parseInt(area, 10),
      city,
      location,
      images: Array.isArray(images) ? images : [],
      ownerId: req.user.id
    });

    res.status(201).json({
      message: 'Property listing created successfully.',
      property
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/properties/:id
 * @desc    Edit a property listing (Owner of listing only)
 * @access  Private
 */
router.put('/properties/:id', authenticateJWT, authorizeRole('owner'), async (req, res, next) => {
  try {
    const propertyId = parseInt(req.params.id, 10);
    const property = await Property.findByPk(propertyId);

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    // Ownership check
    if (property.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You do not own this listing.' });
    }

    const {
      title,
      description,
      price,
      propertyType,
      bedrooms,
      bathrooms,
      area,
      city,
      location,
      images
    } = req.body;

    await property.update({
      title: title || property.title,
      description: description || property.description,
      price: price ? parseFloat(price) : property.price,
      propertyType: propertyType || property.propertyType,
      bedrooms: bedrooms ? parseInt(bedrooms, 10) : property.bedrooms,
      bathrooms: bathrooms ? parseInt(bathrooms, 10) : property.bathrooms,
      area: area ? parseInt(area, 10) : property.area,
      city: city || property.city,
      location: location || property.location,
      images: images || property.images
    });

    res.json({
      message: 'Property listing updated successfully.',
      property
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/properties/:id
 * @desc    Delete a property listing (Owner of listing only)
 * @access  Private
 */
router.delete('/properties/:id', authenticateJWT, authorizeRole('owner'), async (req, res, next) => {
  try {
    const propertyId = parseInt(req.params.id, 10);
    const property = await Property.findByPk(propertyId);

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    // Ownership check
    if (property.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You do not own this listing.' });
    }

    await property.destroy();
    res.json({ message: 'Property listing deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// 3. LEAD / INQUIRY MODULE ROUTES
// ==========================================

/**
 * @route   POST /api/inquiries
 * @desc    Submit a lead inquiry to a property owner (Buyers only; Anti-Spam checks)
 * @access  Private
 */
router.post('/inquiries', authenticateJWT, authorizeRole('buyer'), inquiryLimiter, async (req, res, next) => {
  try {
    const { propertyId, name, email, phone, message, honeypot } = req.body;

    // 1. Honeypot check (anti-spam submission mechanism)
    if (honeypot) {
      return res.status(400).json({ message: 'Spam submission detected.' });
    }

    if (!propertyId || !name || !email || !phone || !message) {
      return res.status(400).json({ message: 'All inquiry details are required.' });
    }

    const parsedPropertyId = parseInt(propertyId, 10);
    const property = await Property.findByPk(parsedPropertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    // 2. Prevent duplicate inquiries by same user for same property in past 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const duplicateInquiry = await Inquiry.findOne({
      where: {
        propertyId: parsedPropertyId,
        buyerId: req.user.id,
        createdAt: {
          [Op.gte]: oneDayAgo
        }
      }
    });

    if (duplicateInquiry) {
      return res.status(400).json({
        message: 'You have already submitted an inquiry for this property in the last 24 hours. Please wait.'
      });
    }

    const inquiry = await Inquiry.create({
      propertyId: parsedPropertyId,
      buyerId: req.user.id,
      name,
      email,
      phone,
      message
    });

    res.status(201).json({
      message: 'Inquiry submitted successfully. The property owner will be in contact.',
      inquiry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/inquiries/received
 * @desc    Get all inquiries received on the owner's properties (Owners only)
 * @access  Private
 */
router.get('/inquiries/received', authenticateJWT, authorizeRole('owner'), async (req, res, next) => {
  try {
    // Fetch inquiries matching properties owned by this user
    const properties = await Property.findAll({
      where: { ownerId: req.user.id },
      attributes: ['id']
    });

    const propertyIds = properties.map(p => p.id);

    const inquiries = await Inquiry.findAll({
      where: {
        propertyId: {
          [Op.in]: propertyIds
        }
      },
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'title', 'price', 'city', 'location']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(inquiries);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/inquiries/sent
 * @desc    Get all inquiries sent by a buyer (Buyers only)
 * @access  Private
 */
router.get('/inquiries/sent', authenticateJWT, authorizeRole('buyer'), async (req, res, next) => {
  try {
    const inquiries = await Inquiry.findAll({
      where: { buyerId: req.user.id },
      include: [
        {
          model: Property,
          as: 'property',
          attributes: ['id', 'title', 'price', 'city', 'location']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(inquiries);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
