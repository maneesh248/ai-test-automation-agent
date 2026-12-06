import { neon } from '@neondatabase/serverless';
import { drizzle, NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from '@/db/schema';

let dbInstance: NeonHttpDatabase<typeof schema> | null = null;

/** Lazily initialize the Drizzle/Neon client at request time so build-time module evaluation does not fail when DATABASE_URL is unset. */
export function getDb(): NeonHttpDatabase<typeof schema> {
  if (!dbInstance) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not configured');
    }
    const sql = neon(databaseUrl);
    dbInstance = drizzle({ client: sql, schema });
  }
  return dbInstance;
}

export const db = new Proxy({} as NeonHttpDatabase<typeof schema>, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});

export * from '@/db/schema';
