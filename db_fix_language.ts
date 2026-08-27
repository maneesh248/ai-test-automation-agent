import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:npg_7zixSeXIqum5@ep-fancy-dust-aqlig0dg-pooler.c-8.us-east-1.aws.neon.tech/ai-test-automation-agent?sslmode=require&channel_binding=require');

async function fix() {
  try {
    await sql`ALTER TABLE repositories DROP COLUMN "Language";`;
    console.log('Dropped capital L Language column');
  } catch(e: any) { 
    console.error(e?.message ?? e);
  }
}
fix();
