const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

// In-memory user store (for demo only, DO NOT use in production)
const users = [];

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static files (including favicon)
app.use(express.static(path.join(__dirname, 'public')));

// View engines: Pug (default) and EJS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.engine('ejs', require('ejs').__express);

// Helper: auth middleware for protected routes
function authenticateJWT(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Routes

// Home page rendered with Pug
app.get('/', (req, res) => {
  const theme = req.cookies.theme || 'light';
  res.render('index.pug', { title: 'Home (Pug)', theme });
});

// Page rendered with EJS
app.get('/ejs', (req, res) => {
  const theme = req.cookies.theme || 'light';
  res.render('index.ejs', { title: 'Home (EJS)', theme });
});

// Route to set favorite theme via cookies
app.post('/theme', (req, res) => {
  const { theme } = req.body;

  if (!theme) {
    return res.status(400).json({ error: 'Theme is required' });
  }

  // Cookie for theme (can be read by client)
  res.cookie('theme', theme, {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({ message: 'Theme saved', theme });
});

// Registration route (very simple demo)
app.post('/auth/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const existing = users.find((u) => u.username === username);
  if (existing) {
    return res.status(409).json({ error: 'User already exists' });
  }

  users.push({ username, password }); // no hashing for demo

  res.status(201).json({ message: 'User registered' });
});

// Login route: generates JWT and saves to httpOnly cookie
app.post('/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = users.find((u) => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ username: user.username }, JWT_SECRET, {
    expiresIn: '1h',
  });

  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 60 * 60 * 1000, // 1 hour
  });

  res.json({ message: 'Logged in', token });
});

// Protected route
app.get('/auth/profile', authenticateJWT, (req, res) => {
  res.json({
    message: 'Protected profile data',
    user: req.user,
  });
});

// Logout route: clear token cookie
app.post('/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});

// Simple info route describing available routes (for README parity)
app.get('/routes-info', (req, res) => {
  res.json({
    routes: [
      'GET /               - Home page (Pug)',
      'GET /ejs            - Home page (EJS)',
      'POST /theme         - Save theme in cookie',
      'POST /auth/register - Register new user',
      'POST /auth/login    - Login and get JWT cookie',
      'GET /auth/profile   - Protected route (JWT required)',
      'POST /auth/logout   - Logout and clear JWT cookie',
    ],
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

