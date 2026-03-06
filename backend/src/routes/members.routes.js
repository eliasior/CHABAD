const express = require('express');
const { getMembers, createMember, getMemberById } = require('../controllers/members.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// All member routes require authentication
router.use(requireAuth);

router.route('/')
    .get(getMembers)
    .post(createMember);

router.route('/:id')
    .get(getMemberById);

module.exports = router;
