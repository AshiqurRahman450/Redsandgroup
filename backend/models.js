const { DataTypes } = require('sequelize');
const sequelize = require('./db');

// User Model
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('owner', 'buyer'),
    allowNull: false,
    defaultValue: 'buyer'
  }
}, {
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['email']
    }
  ]
});

// Property Model
const Property = sequelize.define('Property', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  propertyType: {
    type: DataTypes.ENUM('Apartment', 'House', 'Villa', 'Plot'),
    allowNull: false
  },
  bedrooms: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  bathrooms: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  area: {
    type: DataTypes.INTEGER, // Square feet
    allowNull: false
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false // locality / address
  },
  images: {
    type: DataTypes.JSON, // JSON array of image paths/URLs
    allowNull: true,
    defaultValue: []
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['city']
    },
    {
      // Composite index for fast search & filtering: type + bedrooms + price
      fields: ['propertyType', 'bedrooms', 'price']
    },
    {
      // Index for price filters directly
      fields: ['price']
    },
    {
      // Index for sorting by newest listings
      fields: ['createdAt']
    }
  ]
});

// Inquiry Model
const Inquiry = sequelize.define('Inquiry', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false // Name of buyer
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false // Email of buyer
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false // Phone number of buyer
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['propertyId']
    },
    {
      fields: ['buyerId']
    },
    {
      // For fast duplicate lookup check
      fields: ['propertyId', 'buyerId', 'email', 'createdAt']
    }
  ]
});

// Associations
User.hasMany(Property, { foreignKey: 'ownerId', as: 'properties', onDelete: 'CASCADE' });
Property.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

Property.hasMany(Inquiry, { foreignKey: 'propertyId', as: 'inquiries', onDelete: 'CASCADE' });
Inquiry.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });

User.hasMany(Inquiry, { foreignKey: 'buyerId', as: 'inquiries', onDelete: 'CASCADE' });
Inquiry.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });

module.exports = {
  sequelize,
  User,
  Property,
  Inquiry
};
