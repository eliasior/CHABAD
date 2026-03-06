const prisma = require('../prisma');

// @desc    Export all synagogue data as JSON
// @route   GET /api/data/export
const exportData = async (req, res) => {
    try {
        const synagogueId = req.user.synagogueId;
        const [members, donations, expenses, yahrzeits, aliyot, seats] = await Promise.all([
            prisma.member.findMany({ where: { synagogueId } }),
            prisma.donation.findMany({ where: { synagogueId } }),
            prisma.expense.findMany({ where: { synagogueId } }),
            prisma.yahrzeit.findMany({ where: { synagogueId } }),
            prisma.aliyah.findMany({ where: { synagogueId } }),
            prisma.seat.findMany({ where: { synagogueId } }),
        ]);

        const exportPayload = {
            exportDate: new Date().toISOString(),
            synagogueId,
            data: { members, donations, expenses, yahrzeits, aliyot, seats }
        };

        res.json(exportPayload);
    } catch (error) {
        console.error("exportData error:", error);
        res.status(500).json({ error: 'Failed to export data' });
    }
};

// @desc    Import (restore) synagogue data from JSON backup
// @route   POST /api/data/import
const importData = async (req, res) => {
    try {
        const synagogueId = req.user.synagogueId;
        const { data } = req.body;

        if (!data) return res.status(400).json({ error: 'No data provided' });

        // Clear existing data first
        await prisma.$transaction([
            prisma.seat.deleteMany({ where: { synagogueId } }),
            prisma.aliyah.deleteMany({ where: { synagogueId } }),
            prisma.yahrzeit.deleteMany({ where: { synagogueId } }),
            prisma.donation.deleteMany({ where: { synagogueId } }),
            prisma.expense.deleteMany({ where: { synagogueId } }),
            prisma.member.deleteMany({ where: { synagogueId } }),
        ]);

        // Re-import data with original IDs
        if (data.members?.length) {
            for (const m of data.members) {
                await prisma.member.create({ data: { ...m, synagogueId, updatedAt: new Date() } });
            }
        }
        if (data.donations?.length) {
            for (const d of data.donations) {
                await prisma.donation.create({ data: { ...d, synagogueId, updatedAt: new Date() } });
            }
        }
        if (data.expenses?.length) {
            for (const e of data.expenses) {
                await prisma.expense.create({ data: { ...e, synagogueId, updatedAt: new Date() } });
            }
        }
        if (data.yahrzeits?.length) {
            for (const y of data.yahrzeits) {
                await prisma.yahrzeit.create({ data: { ...y, synagogueId } });
            }
        }
        if (data.aliyot?.length) {
            for (const a of data.aliyot) {
                await prisma.aliyah.create({ data: { ...a, synagogueId } });
            }
        }

        res.json({ message: 'Data imported successfully' });
    } catch (error) {
        console.error("importData error:", error);
        res.status(500).json({ error: 'Failed to import data' });
    }
};

// @desc    Reset all synagogue data
// @route   DELETE /api/data/reset
const resetData = async (req, res) => {
    try {
        const synagogueId = req.user.synagogueId;

        await prisma.$transaction([
            prisma.seat.deleteMany({ where: { synagogueId } }),
            prisma.aliyah.deleteMany({ where: { synagogueId } }),
            prisma.yahrzeit.deleteMany({ where: { synagogueId } }),
            prisma.donation.deleteMany({ where: { synagogueId } }),
            prisma.expense.deleteMany({ where: { synagogueId } }),
            prisma.member.deleteMany({ where: { synagogueId } }),
        ]);

        res.json({ message: 'All data has been reset' });
    } catch (error) {
        console.error("resetData error:", error);
        res.status(500).json({ error: 'Failed to reset data' });
    }
};

module.exports = { exportData, importData, resetData };
