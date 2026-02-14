const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testInsert() {
  try {
    // 1. Get a user
    const user = await prisma.user.findFirst();
    if (!user) {
        console.log("No users found to test with.");
        return;
    }
    console.log(`Testing with User: ${user.id}`);

    // 2. Try Upsert
    const animeId = 12345;
    const entry = await prisma.userLibrary.upsert({
        where: {
            userId_animeId: {
                userId: user.id,
                animeId: animeId
            }
        },
        update: {
            title: "Test Anime",
            status: "Plan to Watch"
        },
        create: {
            userId: user.id,
            animeId: animeId,
            title: "Test Anime",
            status: "Plan to Watch",
            isPublic: true
        }
    });

    console.log("Upsert Success:", entry);

  } catch (e) {
    console.error("Upsert Failed:", e);
  } finally {
    await prisma.$disconnect();
  }
}

testInsert();
