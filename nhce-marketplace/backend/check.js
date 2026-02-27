const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.groupBuy.findMany({ include: { members: true } })
    .then(x => console.log(JSON.stringify(x, null, 2)))
    .catch(console.error)
    .finally(() => prisma.$disconnect());
