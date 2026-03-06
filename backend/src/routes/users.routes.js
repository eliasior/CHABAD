const express = require('express');
const router = express.Router();
const { getUsers, createUser, deleteUser } = require('../controllers/users.controller');
const { requireAuth } = require('../middleware/auth.middleware');

// Optional: protect middleware to ensure only ADMIN can hit these routes
const adminCheck = (req, res, next) => {
    if (req.user && req.user.role === 'ADMIN') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

router.route('/')
    .get(requireAuth, adminCheck, getUsers)
    .post(requireAuth, adminCheck, createUser);

router.route('/:id')
    .delete(requireAuth, adminCheck, deleteUser);

module.exports = router;
