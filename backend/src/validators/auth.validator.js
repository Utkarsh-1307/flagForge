const { z } = require('zod');
const { ROLES } = require('../config/constants');

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum([ROLES.ORG_ADMIN, ROLES.END_USER], {
    errorMap: () => ({ message: 'Role must be ORG_ADMIN or END_USER' }),
  }),
  organizationId: z.string().min(1, 'Organization ID is required'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = { signupSchema, loginSchema };
