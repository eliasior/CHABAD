const bcrypt = require('bcryptjs');
const prisma = require('../prisma');

// @desc    Get all users (Gabbaim) for the current synagogue
// @route   GET /api/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            where: { synagogueId: req.user.synagogueId },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create a new Gabbai
// @route   POST /api/users
// @access  Private (Admin)
const createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        const userExists = await prisma.user.findUnique({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: 'GABBAI',
                synagogueId: req.user.synagogueId
            },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        });

        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete a Gabbai
// @route   DELETE /api/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;

        // Prevent admin from deleting themselves
        if (userId === req.user.id) {
            return res.status(400).json({ message: 'Cannot delete yourself' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.synagogueId !== req.user.synagogueId) {
            return res.status(404).json({ message: 'User not found' });
        }

        await prisma.user.delete({ where: { id: userId } });
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getUsers,
    createUser,
    deleteUser
};
