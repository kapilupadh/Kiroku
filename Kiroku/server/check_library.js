const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkLibrary() {
  try {
    const count = await prisma.userLibrary.count();
    console.log(`Total Library Entries: ${count}`);

    const entries = await prisma.userLibrary.findMany({
        include: { user: true }
    });
    console.log(JSON.stringify(entries, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

checkLibrary();
