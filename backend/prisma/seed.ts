import { PrismaClient } from '../src/generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Delete existing tasks to start clean
  await prisma.task.deleteMany();

  await prisma.task.createMany({
    data: [
      { title: 'Buy groceries', priority: 3, done: false },
      { title: 'Write documentation', priority: 7, done: true },
      { title: 'Fix login bug', priority: 9, done: false },
    ],
  });
  console.log('Seeded 3 tasks.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
