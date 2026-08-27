import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:npg_7zixSeXIqum5@ep-fancy-dust-aqlig0dg-pooler.c-8.us-east-1.aws.neon.tech/ai-test-automation-agent?sslmode=require&channel_binding=require');

async function check() {
  try {
    const res = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema='public'`;
    console.table(res);
  } catch(e: any) { 
    console.error(e?.message ?? e);
  }
}
check();
