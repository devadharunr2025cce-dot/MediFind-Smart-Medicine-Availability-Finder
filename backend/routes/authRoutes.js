const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { register, signIn } = require('../controllers/authController');

const router = express.Router();

router.post('/register', asyncHandler(register));
router.post('/login', asyncHandler(signIn));

module.exports = router;
