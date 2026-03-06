const express = require('express');
const router = express.Router();
const { getSeats, generateSeats, updateSeat, clearSeats } = require('../controllers/seats.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.get('/', getSeats);
router.post('/generate', generateSeats);
router.put('/:id', updateSeat);
router.delete('/clear', clearSeats);

module.exports = router;
