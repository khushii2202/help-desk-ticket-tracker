import { connectDatabase, disconnectDatabase } from '../config/db';
import { User } from '../models';
import { UserRole } from '../types/enums';

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@yopmail.com',
    password: 'Password123!',
    role: UserRole.ADMIN,
  },
  {
    name: 'Support Agent',
    email: 'agent@yopmail.com',
    password: 'Password123!',
    role: UserRole.AGENT,
  },
  {
    name: 'Employee One',
    email: 'employee1@yopmail.com',
    password: 'Password123!',
    role: UserRole.EMPLOYEE,
  },
  {
    name: 'Employee Two',
    email: 'employee2@yopmail.com',
    password: 'Password123!',
    role: UserRole.EMPLOYEE,
  },
];

const runSeed = async (): Promise<void> => {
  await connectDatabase();

  for (const userData of seedUsers) {
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      console.log(`Skipping existing user: ${userData.email} (${existing.role})`);
      continue;
    }

    await User.create(userData);
    console.log(`Created ${userData.role}: ${userData.email}`);
  }

  console.log('Database seed completed.');
  await disconnectDatabase();
};

runSeed().catch(async (error) => {
  console.error('Seed failed:', error);
  await disconnectDatabase();
  process.exit(1);
});
