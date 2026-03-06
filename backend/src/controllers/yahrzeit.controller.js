const prisma = require('../prisma');

// Get all Yahrzeits for the Synagogue
const getYahrzeits = async (req, res) => {
    try {
        const yahrzeits = await prisma.yahrzeit.findMany({
            where: { synagogueId: req.user.synagogueId },
            include: { member: true },
            orderBy: { gregorianDate: 'desc' }
        });
        res.json(yahrzeits);
    } catch (error) {
        console.error("getYahrzeits error:", error);
        res.status(500).json({ error: 'Failed to fetch Yahrzeits' });
    }
};

// Create a new Yahrzeit
const createYahrzeit = async (req, res) => {
    try {
        const { memberId, deceasedName, relation, gregorianDate, hebrewDateStr } = req.body;
        const yahrzeit = await prisma.yahrzeit.create({
            data: {
                synagogueId: req.user.synagogueId,
                memberId,
                deceasedName,
                relation,
                gregorianDate: new Date(gregorianDate),
                hebrewDateStr
            },
            include: { member: true }
        });
        res.status(201).json(yahrzeit);
    } catch (error) {
        console.error("createYahrzeit error:", error);
        res.status(500).json({ error: 'Failed to create Yahrzeit' });
    }
};

// Delete a Yahrzeit
const deleteYahrzeit = async (req, res) => {
    try {
        const { id } = req.params;
        const yahrzeit = await prisma.yahrzeit.findUnique({ where: { id } });

        if (!yahrzeit || yahrzeit.synagogueId !== req.user.synagogueId) {
            return res.status(403).json({ error: 'Unauthorized or not found' });
        }

        await prisma.yahrzeit.delete({ where: { id } });
        res.status(204).send();
    } catch (error) {
        console.error("deleteYahrzeit error:", error);
        res.status(500).json({ error: 'Failed to delete Yahrzeit' });
    }
};

module.exports = {
    getYahrzeits,
    createYahrzeit,
    deleteYahrzeit
};
