const prisma = require('../prisma');

// @desc    Get data for the public digital board
// @route   GET /api/public/board/:synagogueId
// @access  Public
const getBoardData = async (req, res) => {
    try {
        const { synagogueId } = req.params;

        // Verify synagogue exists
        const synagogue = await prisma.synagogue.findUnique({
            where: { id: synagogueId },
            select: { name: true, address: true }
        });

        if (!synagogue) {
            return res.status(404).json({ message: 'Synagogue not found' });
        }

        // Fetch recent generous donations (e.g., last 10)
        const recentDonations = await prisma.donation.findMany({
            where: { synagogueId },
            orderBy: { createdAt: 'desc' },
            take: 10,
            include: { member: { select: { firstName: true, lastName: true } } }
        });

        // Fetch upcoming Yahrzeits
        // For simplicity, we just fetch all Yahrzeits and let the frontend filter, 
        // or just send the most recent/relevant ones. Here we'll send all for now.
        const yahrzeits = await prisma.yahrzeit.findMany({
            where: { synagogueId },
        });

        res.json({
            synagogue,
            recentDonations,
            yahrzeits,
            // We can add mock Zmanim data or fetch from an external API later
            zmanim: {
                shacharit: "06:30",
                mincha: "17:15",
                arvit: "18:00",
                shabbatIn: "17:05",
                shabbatOut: "18:12"
            }
        });

    } catch (error) {
        console.error("getBoardData error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getBoardData
};
