const FeatureFlag = require('../models/FeatureFlag');

const createFlag = async ({ featureKey, enabled, organizationId }) => {
  return FeatureFlag.create({ featureKey, enabled, organizationId });
};

const getFlagsByOrg = async (organizationId) => {
  return FeatureFlag.find({ organizationId }).sort({ createdAt: -1 }).lean();
};

const updateFlag = async (id, organizationId, updates) => {
  const flag = await FeatureFlag.findOneAndUpdate(
    { _id: id, organizationId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!flag) {
    const err = new Error('Feature flag not found');
    err.status = 404;
    throw err;
  }
  return flag;
};

const deleteFlag = async (id, organizationId) => {
  const flag = await FeatureFlag.findOneAndDelete({ _id: id, organizationId });
  if (!flag) {
    const err = new Error('Feature flag not found');
    err.status = 404;
    throw err;
  }
  return flag;
};

const toggleFlag = async (id, organizationId) => {
  const flag = await FeatureFlag.findOne({ _id: id, organizationId });
  if (!flag) {
    const err = new Error('Feature flag not found');
    err.status = 404;
    throw err;
  }
  flag.enabled = !flag.enabled;
  await flag.save();
  return flag;
};

const mongoose = require('mongoose');

const checkFeature = async ({ organizationId, featureKey }) => {
  if (!mongoose.isValidObjectId(organizationId)) {
    return { enabled: false };
  }
  const flag = await FeatureFlag.findOne({
    organizationId,
    featureKey: featureKey.toLowerCase(),
  })
    .select('enabled')
    .lean();
  return { enabled: flag ? flag.enabled : false };
};

module.exports = { createFlag, getFlagsByOrg, updateFlag, deleteFlag, toggleFlag, checkFeature };
