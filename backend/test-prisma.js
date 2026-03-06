const prisma = require('./src/prisma');

async function main() {
    try {
        const synagogue = await prisma.synagogue.findFirst();
        if (!synagogue) {
            console.log("No synagogue found.");
            return;
        }

        const member = await prisma.member.create({
            data: {
                firstName: "Test",
                lastName: "Member",
                synagogueId: synagogue.id,
                birthday: null
            }
        });

        console.log("Member created successfully:", member);

        // cleanup
        await prisma.member.delete({
            where: { id: member.id }
        });
        console.log("Test member deleted.");
    } catch (error) {
        console.error("Prisma Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
