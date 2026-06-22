const express = require('express');
const router = express.Router();
const flagController = require('../controllers/featureFlag.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createFeatureFlagSchema,
  updateFeatureFlagSchema,
} = require('../validators/featureFlag.validator');
const { ROLES } = require('../config/constants');

router.use(authenticate, authorize(ROLES.ORG_ADMIN));

router.post('/', validate(createFeatureFlagSchema), flagController.createFlag);
router.get('/', flagController.getFlags);
router.put('/:id', validate(updateFeatureFlagSchema), flagController.updateFlag);
router.delete('/:id', flagController.deleteFlag);
router.patch('/:id/toggle', flagController.toggleFlag);

module.exports = router;
