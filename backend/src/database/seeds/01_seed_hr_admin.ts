import bcrypt from 'bcrypt';
import type { Knex } from 'knex';

const SALT_ROUNDS = 10;

export async function seed(knex: Knex): Promise<void> {
  const email = 'hr@m360ict.com';
  const existingUser = await knex('hr_users').where({ email }).first();

  if (!existingUser) {
    const passwordHash = await bcrypt.hash('admin123', SALT_ROUNDS);

    await knex('hr_users').insert({
      email,
      name: 'HR Admin',
      password_hash: passwordHash,
    });
  }
}
