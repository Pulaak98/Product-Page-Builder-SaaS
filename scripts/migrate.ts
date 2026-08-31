import { Migrator, FileMigrationProvider } from 'kysely';
import { db } from '../src/lib/db';
import * as path from 'path';
import { promises as fs } from 'fs';

async function migrateToLatest() {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: path.join(__dirname, '../migrations'),
    }),
  });

  const { error, results } = await migrator.migrateToLatest();

  results?.forEach((it) => {
    if (it.status === 'Success') {
      console.log(`[Migration SUCCESS] "${it.migrationName}" executed successfully.`);
    } else if (it.status === 'Error') {
      console.error(`[Migration FAILED] "${it.migrationName}" failed to execute.`);
    }
  });

  if (error) {
    console.error('Failed to run database migrations: ', error);
    process.exit(1);
  }

  await db.destroy();
}

migrateToLatest();