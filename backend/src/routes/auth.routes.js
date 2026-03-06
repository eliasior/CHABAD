const express = require('express');
const { registerSynagogue, loginUser, getMe } = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/register-synagogue', registerSynagogue);
router.post('/login', loginUser);
router.get('/me', requireAuth, getMe);

module.exports = router;
