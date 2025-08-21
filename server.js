const express = require('express');
require('dotenv').config();
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDb = require('./config/db');
const errorHandler = require('./middleware/error');
const path = require('path');

// Route files
const citiesRoutes = require('./routes/citiesRoutes');
const attractionsRoutes = require('./routes/attractionsRoutes');
const reviewsRoutes = require('./routes/reviewsRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const mapRoutes = require('./routes/mapRoutes');

// Connect to database
connectDb();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security middleware
app.use(helmet());
app.use(cors({
  origin: [
    'http://localhost',
    'http://localhost:3000',
    'http://10.0.2.2:3001',
    'http://localhost:3001',
    'http://<your-local-ip>:3001',
    'http://<your-flutter-app>'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/cities', citiesRoutes);
app.use('/api/attractions', attractionsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/map', mapRoutes);

// Error handler middleware
app.use(errorHandler); 

const PORT = process.env.PORT || 5000;
 
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

process.on('unhandledRejection', (err, promise) => { 
  console.error(`Error: ${err.message}`); 
  // Close server & exit process
  server.close(() => process.exit(1));
});