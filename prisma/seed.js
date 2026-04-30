const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const login = process.env.ADMIN_DEFAULT_LOGIN || 'admin';
  const password = process.env.ADMIN_DEFAULT_PASSWORD || 'changeme';
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { login },
    update: { passwordHash },
    create: { login, passwordHash },
  });

  console.log(`Admin user "${login}" created/updated.`);

  const directions = [
    'DRH',
    'DAJE',
    'DPST',
    'DSN',
    'DELT',
    'DAGF',
    'DJE',
    'DC',
    'DSI',
    'Autre',
  ];

  for (const nom of directions) {
    await prisma.direction.upsert({
      where: { nom },
      update: {},
      create: { nom },
    });
  }

  console.log(`${directions.length} directions created/verified.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
