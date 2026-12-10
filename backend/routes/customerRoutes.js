const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const { searchMedicines } = require('../controllers/customerController');

const router = express.Router();

router.use(authenticate, requireRole('customer'));
router.get('/', asyncHandler(searchMedicines));

module.exports = router;
