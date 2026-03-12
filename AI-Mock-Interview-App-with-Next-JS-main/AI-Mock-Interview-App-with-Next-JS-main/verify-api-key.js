// Simple API key verification
const fs = require('fs');

try {
  const envContent = fs.readFileSync('.env.local', 'utf8');
  console.log('📄 .env.local content:');
  console.log(envContent);
  
  const hasApiKey = envContent.includes('GEMINI_API_KEY=');
  const hasValue = envContent.includes('GEMINI_API_KEY=your_gemini_api_key_here') === false;
  
  console.log('\n🔍 Analysis:');
  console.log('Has API key variable:', hasApiKey ? '✅' : '❌');
  console.log('Has actual API key value:', hasValue ? '✅' : '❌');
  
  if (!hasValue) {
    console.log('\n❌ ISSUE: You need to replace "your_gemini_api_key_here" with your actual Gemini API key');
  }
  
} catch (error) {
  console.error('❌ Could not read .env.local:', error.message);
}
