const prisma = require('../prisma');

// @desc    Get all donations for a synagogue
// @route   GET /api/donations
// @access  Private
const getDonations = async (req, res) => {
    try {
        const donations = await prisma.donation.findMany({
            where: { synagogueId: req.user.synagogueId },
            include: {
                member: {
                    select: { firstName: true, lastName: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Fast Entry - Create multiple donations
// @route   POST /api/donations/bulk
// @access  Private
const createBulkDonations = async (req, res) => {
    try {
        const { donations } = req.body;

        if (!Array.isArray(donations) || donations.length === 0) {
            return res.status(400).json({ message: 'Please provide an array of donations' });
        }

        // Attach synagogueId to all records
        const donationsToCreate = donations.map(d => ({
            memberId: d.memberId,
            amount: parseFloat(d.amount),
            description: d.description,
            status: d.status || 'PENDING',
            paymentMethod: d.paymentMethod || 'NONE',
            hebrewDate: d.hebrewDate,
            synagogueId: req.user.synagogueId,
        }));

        const createdDonations = await prisma.donation.createMany({
            data: donationsToCreate,
        });

        res.status(201).json({ message: `${createdDonations.count} donations added successfully.` });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update a donation status (e.g. Mark as Paid)
// @route   PUT /api/donations/:id/status
// @access  Private
const updateDonationStatus = async (req, res) => {
    try {
        const { status, paymentMethod } = req.body;

        const donation = await prisma.donation.findFirst({
            where: {
                id: req.params.id,
                synagogueId: req.user.synagogueId, // Crucial for Data Isolation
            }
        });

        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        const updatedDonation = await prisma.donation.update({
            where: { id: donation.id },
            data: {
                status: status || donation.status,
                paymentMethod: paymentMethod || donation.paymentMethod,
            }
        });

        res.json(updatedDonation);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getDonations,
    createBulkDonations,
    updateDonationStatus,
};
