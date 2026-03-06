const express = require('express');
const { getExpenses, createExpense, deleteExpense } = require('../controllers/expenses.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// All expense routes require authentication
router.use(requireAuth);

router.route('/')
    .get(getExpenses)
    .post(createExpense);

router.delete('/:id', deleteExpense);

module.exports = router;
