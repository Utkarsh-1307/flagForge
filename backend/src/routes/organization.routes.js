const express = require('express');
const router = express.Router();
const orgController = require('../controllers/organization.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrganizationSchema } = require('../validators/organization.validator');
const { ROLES } = require('../config/constants');

router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.post('/', validate(createOrganizationSchema), orgController.createOrganization);
router.get('/', orgController.getOrganizations);

module.exports = router;
