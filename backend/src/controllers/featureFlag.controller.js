const flagService = require('../services/featureFlag.service');

const createFlag = async (req, res, next) => {
  try {
    const flag = await flagService.createFlag({
      ...req.body,
      organizationId: req.user.organizationId,
    });
    res.status(201).json({ success: true, data: flag });
  } catch (err) {
    next(err);
  }
};

const getFlags = async (req, res, next) => {
  try {
    const flags = await flagService.getFlagsByOrg(req.user.organizationId);
    res.status(200).json({ success: true, data: flags });
  } catch (err) {
    next(err);
  }
};

const updateFlag = async (req, res, next) => {
  try {
    const flag = await flagService.updateFlag(
      req.params.id,
      req.user.organizationId,
      req.body
    );
    res.status(200).json({ success: true, data: flag });
  } catch (err) {
    next(err);
  }
};

const deleteFlag = async (req, res, next) => {
  try {
    await flagService.deleteFlag(req.params.id, req.user.organizationId);
    res.status(200).json({ success: true, message: 'Feature flag deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const toggleFlag = async (req, res, next) => {
  try {
    const flag = await flagService.toggleFlag(req.params.id, req.user.organizationId);
    res.status(200).json({ success: true, data: flag });
  } catch (err) {
    next(err);
  }
};

const checkFeature = async (req, res, next) => {
  try {
    const result = await flagService.checkFeature(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { createFlag, getFlags, updateFlag, deleteFlag, toggleFlag, checkFeature };
