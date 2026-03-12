const { neon } = require('@neondatabase/serverless');

const sql = neon('postgresql://neondb_owner:npg_uYtOvPXT5JI3@ep-divine-bread-a1tvknzk-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');

async function checkTables() {
  try {
    const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log('Tables in database:', tables);
    
    const mockInterviewCheck = await sql`SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'MockInterview')`;
    const userAnswerCheck = await sql`SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'userAnswer')`;
    
    console.log('MockInterview exists:', mockInterviewCheck[0].exists);
    console.log('userAnswer exists:', userAnswerCheck[0].exists);
  } catch (error) {
    console.error('Error:', error);
  }
}

checkTables();
