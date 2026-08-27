import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:npg_7zixSeXIqum5@ep-fancy-dust-aqlig0dg-pooler.c-8.us-east-1.aws.neon.tech/ai-test-automation-agent?sslmode=require&channel_binding=require');

async function createTable() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS test_cases (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        repo_id VARCHAR(255),
        repo_name VARCHAR(255) NOT NULL,
        repo_owner VARCHAR(255) NOT NULL,
        branch VARCHAR(100) DEFAULT 'main',
        title VARCHAR(500) NOT NULL,
        description TEXT NOT NULL,
        type VARCHAR(100) NOT NULL,
        priority VARCHAR(50) NOT NULL,
        target_route VARCHAR(500),
        target_files JSONB DEFAULT '[]'::jsonb,
        expected_result TEXT,
        browserbase_script TEXT,
        status VARCHAR(100) DEFAULT 'generated',
        created_at TIMESTAMP DEFAULT NOW(),
        logs JSONB DEFAULT '[]'::jsonb,
        session_id VARCHAR(255),
        session_url VARCHAR(500)
      );
    `;
    console.log('Created test_cases table successfully');
  } catch(e: any) { 
    console.error(e?.message ?? e);
  }
}
createTable();
