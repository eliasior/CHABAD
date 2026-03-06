const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

const generateToken = (id, synagogueId, role) => {
    return jwt.sign({ id, synagogueId, role }, process.env.JWT_SECRET || 'super_secret', {
        expiresIn: '30d',
    });
};

// @desc    Register a new Synagogue and the initial Admin User (Gabbai)
// @route   POST /api/auth/register-synagogue
// @access  Public
const registerSynagogue = async (req, res) => {
    try {
        const { synagogueName, synagogueAddress, userName, email, password } = req.body;

        if (!synagogueName || !userName || !email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const userExists = await prisma.user.findUnique({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create Synagogue and User in a transaction
        const result = await prisma.$transaction(async (tx) => {
            const synagogue = await tx.synagogue.create({
                data: {
                    name: synagogueName,
                    address: synagogueAddress,
                },
            });

            const user = await tx.user.create({
                data: {
                    name: userName,
                    email,
                    passwordHash,
                    synagogueId: synagogue.id,
                },
            });

            return { synagogue, user };
        });

        res.status(201).json({
            message: 'Synagogue and Gabbai created successfully',
            user: {
                id: result.user.id,
                name: result.user.name,
                email: result.user.email,
                role: result.user.role,
                synagogueId: result.synagogue.id,
                synagogueName: result.synagogue.name,
            },
            token: generateToken(result.user.id, result.synagogue.id, result.user.role),
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Authenticate User and get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
            include: { synagogue: true },
        });

        if (user && (await bcrypt.compare(password, user.passwordHash))) {
            res.json({
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    synagogueId: user.synagogueId,
                    synagogueName: user.synagogue.name,
                },
                token: generateToken(user.id, user.synagogueId, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: { synagogue: true },
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            synagogueId: user.synagogueId,
            synagogueName: user.synagogue.name,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    registerSynagogue,
    loginUser,
    getMe,
};
