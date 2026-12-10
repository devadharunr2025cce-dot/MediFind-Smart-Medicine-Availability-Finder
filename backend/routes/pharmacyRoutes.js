const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  listOwnMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine
} = require('../controllers/pharmacyController');

const router = express.Router();

router.use(authenticate, requireRole('pharmacy'));
router.get('/listings', asyncHandler(listOwnMedicines));
router.post('/listings', asyncHandler(addMedicine));
router.put('/listings/:id', asyncHandler(updateMedicine));
router.delete('/listings/:id', asyncHandler(deleteMedicine));

module.exports = router;
