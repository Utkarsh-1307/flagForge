const Organization = require('../models/Organization');

const createOrganization = async ({ name }) => {
  const org = await Organization.create({ name });
  return org;
};

const getAllOrganizations = async () => {
  return Organization.find().sort({ createdAt: -1 }).lean();
};

module.exports = { createOrganization, getAllOrganizations };
