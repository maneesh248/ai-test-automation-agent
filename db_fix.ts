import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:npg_7zixSeXIqum5@ep-fancy-dust-aqlig0dg-pooler.c-8.us-east-1.aws.neon.tech/ai-test-automation-agent?sslmode=require&channel_binding=require');

async function run() {
  try {
    await sql`ALTER TABLE repositories ADD COLUMN IF NOT EXISTS description text;`;
    console.log('Added description');
    await sql`ALTER TABLE repositories ADD COLUMN IF NOT EXISTS language text;`;
    console.log('Added language');
    await sql`ALTER TABLE repositories ADD COLUMN IF NOT EXISTS owner text;`;
    console.log('Added owner');
    await sql`ALTER TABLE repositories ADD COLUMN IF NOT EXISTS default_branch text;`;
    console.log('Added default_branch');
    await sql`ALTER TABLE repositories ADD COLUMN IF NOT EXISTS target_domain varchar;`;
    console.log('Added target_domain');
    await sql`ALTER TABLE repositories ADD COLUMN IF NOT EXISTS global_instruction text;`;
    console.log('Added global_instruction');
  } catch(e: any) { 
    console.error(e?.message ?? e);
  }
}
run();
