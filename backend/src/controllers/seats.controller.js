const prisma = require('../prisma');

// @desc    Get all seats for the Synagogue
// @route   GET /api/seats
// @access  Private
const getSeats = async (req, res) => {
    try {
        const seats = await prisma.seat.findMany({
            where: { synagogueId: req.user.synagogueId },
            include: { member: { select: { firstName: true, lastName: true } } },
            orderBy: [{ row: 'asc' }, { number: 'asc' }]
        });
        res.json(seats);
    } catch (error) {
        console.error("getSeats error:", error);
        res.status(500).json({ error: 'Failed to fetch seats' });
    }
};

// @desc    Setup initial seats for Synagogue (generate grid)
// @route   POST /api/seats/generate
// @access  Private
const generateSeats = async (req, res) => {
    try {
        const { rows, seatsPerRow, defaultPrice } = req.body;
        const synagogueId = req.user.synagogueId;

        // Prevent generating if seats already exist to avoid corruption.
        const existingCount = await prisma.seat.count({ where: { synagogueId } });
        if (existingCount > 0) {
            return res.status(400).json({ error: 'Seats already generated for this synagogue' });
        }

        const seatData = [];
        for (let r = 0; r < rows; r++) {
            // Convert index to letter (0=A, 1=B, etc)
            const rowLabel = String.fromCharCode(65 + r);
            for (let n = 1; n <= seatsPerRow; n++) {
                seatData.push({
                    row: rowLabel,
                    number: n,
                    price: defaultPrice || 0,
                    synagogueId
                });
            }
        }

        await prisma.seat.createMany({ data: seatData });
        const seats = await prisma.seat.findMany({ where: { synagogueId } });
        res.status(201).json(seats);
    } catch (error) {
        console.error("generateSeats error:", error);
        res.status(500).json({ error: 'Failed to generate seats' });
    }
};

// @desc    Update a seat (reserve, pay, assign member)
// @route   PUT /api/seats/:id
// @access  Private
const updateSeat = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, memberId, price } = req.body;

        const seat = await prisma.seat.findFirst({
            where: { id, synagogueId: req.user.synagogueId }
        });

        if (!seat) {
            return res.status(404).json({ error: 'Seat not found' });
        }

        const updatedSeat = await prisma.seat.update({
            where: { id },
            data: {
                status: status !== undefined ? status : seat.status,
                memberId: memberId !== undefined ? memberId : seat.memberId,
                price: price !== undefined ? price : seat.price
            },
            include: { member: { select: { firstName: true, lastName: true } } }
        });

        res.json(updatedSeat);
    } catch (error) {
        console.error("updateSeat error:", error);
        res.status(500).json({ error: 'Failed to update seat' });
    }
};

// @desc    Clear all seats for a Synagogue (Reset grid)
// @route   DELETE /api/seats/clear
const clearSeats = async (req, res) => {
    try {
        const synagogueId = req.user.synagogueId;

        await prisma.seat.deleteMany({
            where: { synagogueId }
        });

        res.json({ message: 'Seating grid cleared successfully' });
    } catch (error) {
        console.error("clearSeats error:", error);
        res.status(500).json({ error: 'Failed to clear seats' });
    }
};

module.exports = {
    getSeats,
    generateSeats,
    updateSeat,
    clearSeats
};
