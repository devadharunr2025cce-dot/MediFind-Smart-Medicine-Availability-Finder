const jwt = require('jsonwebtoken');
const User = require('../models/User');

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    pharmacyName: user.pharmacyName,
    phone: user.phone,
    address: user.address
  };
}

function createToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function register(req, res) {
  const { name, email, password, role, pharmacyName, phone, address } = req.body || {};
  if (!['pharmacy', 'customer'].includes(role)) {
    return res.status(400).json({ message: 'Choose Pharmacy or Customer.' });
  }
  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    pharmacyName: role === 'pharmacy' ? pharmacyName : undefined,
    phone: role === 'pharmacy' ? phone : undefined,
    address: role === 'pharmacy' ? address : undefined
  });
  return res.status(201).json({ token: createToken(user), user: publicUser(user) });
}

async function signIn(req, res) {
  const { email, password, role } = req.body || {};
  if (!['pharmacy', 'customer'].includes(role)) {
    return res.status(400).json({ message: 'Choose Pharmacy or Customer.' });
  }
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter your email and password.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  if (user.role !== role) {
    return res.status(403).json({ message: `This account is registered as ${user.role === 'pharmacy' ? 'Pharmacy' : 'Customer'}. Choose the matching sign-in option.` });
  }

  return res.json({ token: createToken(user), user: publicUser(user) });
}

module.exports = { register, signIn };
