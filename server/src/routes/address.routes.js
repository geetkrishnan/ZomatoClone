const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { ROLES } = require('../utils/constants');
const addressController = require('../controllers/address.controller');

const router = express.Router();

router.use(authenticate, authorizeRoles(ROLES.CUSTOMER));

router.route('/')
  .get(addressController.getAddresses)
  .post(addressController.createAddress);

router.route('/:id')
  .patch(addressController.updateAddress)
  .delete(addressController.deleteAddress);

module.exports = router;
