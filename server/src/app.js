const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/env');
const errorHandler = require('./middleware/error');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/users.routes');
const bugRoutes = require('./routes/bugs.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();

console.log('CORS Origins:', config.CLIENT_ORIGIN.split(','));

app.use((req, res, next) => {
  const allowedOrigins = config.CLIENT_ORIGIN.split(',');
  const origin = req.headers.origin;

  if (!origin || allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin || '*');
  }

  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin,X-Requested-With,Content-Type,Accept,Authorization');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
});

if (config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV
  });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/bugs', bugRoutes);
app.use('/api', aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    statusCode: 404
  });
});

app.use(errorHandler);

module.exports = app;