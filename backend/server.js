const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const sequelize = require('./db');
const routes = require('./routes');
const { globalErrorHandler } = require('./middleware');
const swaggerDocument = require('./swagger.json');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup: allow Next.js development client (localhost:3000) with credentials
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Request logger middleware for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  const originalJson = res.json;
  res.json = function (body) {
    console.log(`  => Response: ${res.statusCode}`);
    return originalJson.apply(this, arguments);
  };
  next();
});

// Expose API documentation at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount all REST API endpoints under /api
app.use('/api', routes);

// Base route redirection to swagger UI
app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

// Global error handler must be the last middleware
app.use(globalErrorHandler);

// Connect to database and start server
const startServer = async () => {
  try {
    console.log('Connecting to PostgreSQL...');
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Sync database schemas (does not recreate if they exist, except in seeds)
    await sequelize.sync();
    console.log('Database schemas synchronized.');

    app.listen(PORT, () => {
      console.log(`=================================================`);
      console.log(`Server is running in development mode on port ${PORT}`);
      console.log(`API Docs:    http://localhost:${PORT}/api-docs`);
      console.log(`Backend API: http://localhost:${PORT}/api`);
      console.log(`=================================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
