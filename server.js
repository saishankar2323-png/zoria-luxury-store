require('dotenv').config();
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !SESSION_SECRET) {
  console.error('Missing ADMIN_USERNAME, ADMIN_PASSWORD, or SESSION_SECRET environment variable.');
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 12 || SESSION_SECRET.length < 32) {
  console.error('ADMIN_PASSWORD must be at least 12 characters and SESSION_SECRET at least 32 characters.');
  process.exit(1);
}

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '10kb' }));
app.use(session({
  name: 'zoria_admin_session',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: 'auto', sameSite: 'strict', maxAge: 8 * 60 * 60 * 1000 }
}));

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many login attempts. Try again in 15 minutes.' } });
const equal = (a, b) => {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const requireAdmin = (req, res, next) => req.session && req.session.isAdmin ? next() : res.status(401).json({ error: 'Authentication required.' });

app.post('/api/admin/login', loginLimiter, (req, res, next) => {
  const { username, password } = req.body || {};
  if (!equal(username || '', ADMIN_USERNAME) || !equal(password || '', ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.isAdmin = true;
    req.session.save(err2 => err2 ? next(err2) : res.json({ ok: true }));
  });
});
app.get('/api/admin/me', requireAdmin, (_req, res) => res.json({ ok: true }));
app.post('/api/admin/logout', (req, res) => req.session.destroy(() => {
  res.clearCookie('zoria_admin_session', { httpOnly: true, sameSite: 'strict', secure: 'auto' });
  res.json({ ok: true });
}));
app.use(express.static(__dirname));
app.get('*', (_req, res) => res.sendFile(require('path').join(__dirname, 'index.html')));
app.listen(PORT, () => console.log(`ZORIA server listening on ${PORT}`));
