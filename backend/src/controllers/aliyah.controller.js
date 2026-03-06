const prisma = require('../prisma');

// Get all Aliyot for the Synagogue
const getAliyot = async (req, res) => {
    try {
        const aliyot = await prisma.aliyah.findMany({
            where: { synagogueId: req.user.synagogueId },
            include: { member: true },
            orderBy: { date: 'desc' }
        });
        res.json(aliyot);
    } catch (error) {
        console.error("getAliyot error:", error);
        res.status(500).json({ error: 'Failed to fetch Aliyot' });
    }
};

// Create an Aliyah
const createAliyah = async (req, res) => {
    try {
        const { memberId, parsha, aliyahType, date } = req.body;
        const aliyah = await prisma.aliyah.create({
            data: {
                synagogueId: req.user.synagogueId,
                memberId,
                parsha,
                aliyahType,
                date: new Date(date)
            },
            include: { member: true }
        });
        res.status(201).json(aliyah);
    } catch (error) {
        console.error("createAliyah error:", error);
        res.status(500).json({ error: 'Failed to record Aliyah' });
    }
};

// Delete an Aliyah
const deleteAliyah = async (req, res) => {
    try {
        const { id } = req.params;
        const aliyah = await prisma.aliyah.findUnique({ where: { id } });

        if (!aliyah || aliyah.synagogueId !== req.user.synagogueId) {
            return res.status(403).json({ error: 'Unauthorized or not found' });
        }

        await prisma.aliyah.delete({ where: { id } });
        res.status(204).send();
    } catch (error) {
        console.error("deleteAliyah error:", error);
        res.status(500).json({ error: 'Failed to delete Aliyah' });
    }
};

module.exports = {
    getAliyot,
    createAliyah,
    deleteAliyah
};
