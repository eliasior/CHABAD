const prisma = require('../prisma');

// @desc    Get all members
// @route   GET /api/members
// @access  Private
const getMembers = async (req, res) => {
    try {
        const members = await prisma.member.findMany({
            where: { synagogueId: req.user.synagogueId },
            orderBy: { createdAt: 'desc' },
        });
        res.json(members);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create a new member
// @route   POST /api/members
// @access  Private
const createMember = async (req, res) => {
    try {
        const { firstName, lastName, phone, email, jewishName, notes, birthday } = req.body;

        if (!firstName) {
            return res.status(400).json({ message: 'First name is required' });
        }

        const member = await prisma.member.create({
            data: {
                firstName,
                lastName,
                phone,
                email,
                jewishName,
                notes,
                birthday: birthday ? new Date(birthday) : null,
                synagogueId: req.user.synagogueId,
            },
        });

        res.status(201).json(member);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get member by ID
// @route   GET /api/members/:id
// @access  Private
const getMemberById = async (req, res) => {
    try {
        const member = await prisma.member.findFirst({
            where: {
                id: req.params.id,
                synagogueId: req.user.synagogueId,
            },
            include: {
                donations: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!member) {
            return res.status(404).json({ message: 'Member not found' });
        }

        res.json(member);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getMembers,
    createMember,
    getMemberById,
};
