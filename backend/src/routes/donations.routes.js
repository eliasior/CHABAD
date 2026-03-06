const express = require('express');
const { getDonations, createBulkDonations, updateDonationStatus } = require('../controllers/donations.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// All donation routes require authentication
router.use(requireAuth);

router.route('/')
    .get(getDonations);

router.route('/bulk')
    .post(createBulkDonations);

router.route('/:id/status')
    .put(updateDonationStatus);

module.exports = router;
