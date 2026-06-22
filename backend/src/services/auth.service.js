const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');
const { ROLES } = require('../config/constants');

const SALT_ROUNDS = 12;

const generateToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const signup = async ({ name, email, password, role, organizationId }) => {
  const org = await Organization.findById(organizationId);
  if (!org) {
    const err = new Error('Organization not found');
    err.status = 404;
    throw err;
  }

  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, role, organizationId });

  const token = generateToken({
    id: user._id,
    role: user.role,
    organizationId: user.organizationId,
  });

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    },
  };
};

const login = async ({ email, password }) => {
  // Super admin is not stored in DB — compare against env credentials
  if (
    email === process.env.SUPER_ADMIN_EMAIL &&
    password === process.env.SUPER_ADMIN_PASSWORD
  ) {
    const token = generateToken({
      id: 'super-admin',
      role: ROLES.SUPER_ADMIN,
      organizationId: null,
    });
    return {
      token,
      user: {
        id: 'super-admin',
        name: 'Super Admin',
        email,
        role: ROLES.SUPER_ADMIN,
        organizationId: null,
      },
    };
  }

  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const token = generateToken({
    id: user._id,
    role: user.role,
    organizationId: user.organizationId,
  });

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    },
  };
};

module.exports = { signup, login };
