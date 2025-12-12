const rawClientOrigins = process.env.CLIENT_URLS || process.env.CLIENT_URL || 'http://localhost:8080,http://localhost:5173';

const ALLOWED_CLIENT_ORIGINS = rawClientOrigins
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const DEFAULT_CLIENT_URL = ALLOWED_CLIENT_ORIGINS[0] || 'http://localhost:8080';

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true);
    }
    
    // Allow explicitly configured origins
    if (ALLOWED_CLIENT_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    
    // In development, allow local network IPs (172.x.x.x, 192.168.x.x, 10.x.x.x)
    if (process.env.NODE_ENV === 'development') {
      const isLocalNetwork = /^https?:\/\/(172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.|10\.|localhost|127\.0\.0\.1)/.test(origin);
      if (isLocalNetwork) {
        console.log(`Allowing local network origin: ${origin}`);
        return callback(null, true);
      }
    }
    
    console.warn(`Blocked CORS request from origin: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
};

module.exports = {
  corsOptions,
  ALLOWED_CLIENT_ORIGINS,
  DEFAULT_CLIENT_URL
};

