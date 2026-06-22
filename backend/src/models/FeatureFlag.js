const mongoose = require('mongoose');

const featureFlagSchema = new mongoose.Schema(
  {
    featureKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    enabled: {
      type: Boolean,
      default: false,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
  },
  { timestamps: true }
);

// Unique featureKey per organization — prevents duplicate keys within the same org
featureFlagSchema.index({ featureKey: 1, organizationId: 1 }, { unique: true });
featureFlagSchema.index({ organizationId: 1 });

module.exports = mongoose.model('FeatureFlag', featureFlagSchema);
