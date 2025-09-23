// Centralized configuration loader with dotenv fallback
const fs = require('fs');
const path = require('path');

// Prefer .env in project root; fall back to .env.example if present
const projectRoot = process.cwd();
const envPath = fs.existsSync(path.join(projectRoot, '.env'))
  ? path.join(projectRoot, '.env')
  : fs.existsSync(path.join(projectRoot, '.env.example'))
    ? path.join(projectRoot, '.env.example')
    : null;

if (envPath) {
  require('dotenv').config({ path: envPath });
}

const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
};

const config = {
  port: toInt(process.env.PORT, 3100),
  jwtSecret: process.env.PRIVATE_KEY || 'dev-insecure-secret-change-me',
  staticDir: path.join(__dirname, '..', 'Public_static'),
  google: {
    clientID: process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || process.env.CLIENT_SECRET || '',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || `http://localhost:${toInt(process.env.PORT, 3100)}/auth/google/callback`,
    enabled: Boolean(process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID),
  },
};

module.exports = config;


