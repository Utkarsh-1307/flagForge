const orgService = require('../services/organization.service');

const createOrganization = async (req, res, next) => {
  try {
    const org = await orgService.createOrganization(req.body);
    res.status(201).json({ success: true, data: org });
  } catch (err) {
    next(err);
  }
};

const getOrganizations = async (req, res, next) => {
  try {
    const orgs = await orgService.getAllOrganizations();
    res.status(200).json({ success: true, data: orgs });
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrganization, getOrganizations };
