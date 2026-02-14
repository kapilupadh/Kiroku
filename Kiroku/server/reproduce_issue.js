const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function reproduce() {
  try {
    // 1. Create or Find User A
    const emailA = "userA@test.com";
    let userA = await prisma.user.findUnique({ where: { email: emailA } });
    if (!userA) {
        userA = await prisma.user.create({
            data: { email: emailA, password: "hash", profile: { create: { username: "userA" } } }
        });
    }

    // 2. Create or Find User B
    const emailB = "userB@test.com";
    let userB = await prisma.user.findUnique({ where: { email: emailB } });
    if (!userB) {
        userB = await prisma.user.create({
            data: { email: emailB, password: "hash", profile: { create: { username: "userB" } } }
        });
    }

    const testAnimeId = 99999;

    console.log("Attempting insert for User A...");
    await prisma.userLibrary.upsert({
        where: { userId_animeId: { userId: userA.id, animeId: testAnimeId } },
        update: {},
        create: { userId: userA.id, animeId: testAnimeId, title: "Test", status: "Plan" }
    });
    console.log("User A success.");

    console.log("Attempting insert for User B (Same Anime ID)...");
    await prisma.userLibrary.upsert({
         where: { userId_animeId: { userId: userB.id, animeId: testAnimeId } },
         update: {},
         create: { userId: userB.id, animeId: testAnimeId, title: "Test", status: "Plan" }
    });
    console.log("User B success. Schema is CORRECT.");

  } catch (e) {
    console.error("User B Failed. Schema is OUT OF SYNC (Global Unique Constraint Exists).");
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

reproduce();
