const { z } = require('zod');

const featureKeyPattern = /^[a-z0-9_-]+$/;

const createFeatureFlagSchema = z.object({
  featureKey: z
    .string()
    .min(2, 'Feature key must be at least 2 characters')
    .max(100, 'Feature key must be at most 100 characters')
    .regex(featureKeyPattern, 'Feature key may only contain lowercase letters, digits, underscores, and hyphens'),
  enabled: z.boolean().optional().default(false),
});

const updateFeatureFlagSchema = z.object({
  featureKey: z
    .string()
    .min(2)
    .max(100)
    .regex(featureKeyPattern, 'Feature key may only contain lowercase letters, digits, underscores, and hyphens')
    .optional(),
  enabled: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update',
});

const featureCheckSchema = z.object({
  organizationId: z.string().min(1, 'Organization ID is required'),
  featureKey: z.string().min(1, 'Feature key is required'),
});

module.exports = { createFeatureFlagSchema, updateFeatureFlagSchema, featureCheckSchema };
