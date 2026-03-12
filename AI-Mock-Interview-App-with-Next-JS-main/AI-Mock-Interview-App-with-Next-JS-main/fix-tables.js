const { neon } = require('@neondatabase/serverless');

const sql = neon('postgresql://neondb_owner:npg_uYtOvPXT5JI3@ep-divine-bread-a1tvknzk-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');

async function recreateTables() {
  try {
    console.log('Dropping existing tables...');
    await sql`DROP TABLE IF EXISTS "MockInterview" CASCADE`;
    await sql`DROP TABLE IF EXISTS "userAnswer" CASCADE`;
    
    console.log('Creating MockInterview table with correct case...');
    await sql`
      CREATE TABLE "MockInterview" (
        id SERIAL PRIMARY KEY,
        jsonMockResp TEXT NOT NULL,
        jobPosition VARCHAR(255) NOT NULL,
        jobDesc VARCHAR(255) NOT NULL,
        jobExperience VARCHAR(255) NOT NULL,
        createdBy VARCHAR(255) NOT NULL,
        createdAt VARCHAR(255),
        mockId VARCHAR(255) NOT NULL
      )
    `;
    
    console.log('Creating userAnswer table with correct case...');
    await sql`
      CREATE TABLE "userAnswer" (
        id SERIAL PRIMARY KEY,
        mockIdRef VARCHAR(255) NOT NULL,
        question VARCHAR(255) NOT NULL,
        correctAns TEXT,
        userAns TEXT,
        feedback TEXT,
        rating VARCHAR(255),
        userEmail VARCHAR(255),
        createdAt VARCHAR(255)
      )
    `;
    
    console.log('Database tables recreated with correct case!');
  } catch (error) {
    console.error('Error:', error);
  }
}

recreateTables();
