export async function GET() {
  return Response.json({
    GEMINI_API_KEY: process.env.GEMINI_API_KEY ? 'SET' : 'NOT SET',
    NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT: process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT || 'NOT SET',
    allEnv: Object.keys(process.env).filter(key => key.includes('GEMINI'))
  });
}
