const prisma = require('../prisma');

// @desc    Get all expenses
// @route   GET /api/expenses
// @access  Private
const getExpenses = async (req, res) => {
    try {
        const expenses = await prisma.expense.findMany({
            where: { synagogueId: req.user.synagogueId },
            orderBy: { date: 'desc' },
        });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
const createExpense = async (req, res) => {
    try {
        const { amount, category, description, date } = req.body;

        if (!amount || !category) {
            return res.status(400).json({ message: 'Amount and category are required' });
        }

        const expense = await prisma.expense.create({
            data: {
                amount: parseFloat(amount),
                category,
                description,
                date: date ? new Date(date) : new Date(),
                synagogueId: req.user.synagogueId,
            },
        });

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const expense = await prisma.expense.findFirst({
            where: { id, synagogueId: req.user.synagogueId }
        });

        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        await prisma.expense.delete({ where: { id } });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getExpenses,
    createExpense,
    deleteExpense,
};
