console.log('Test started');
console.log('Node.js version:', process.version);
console.log('Current directory:', process.cwd());

try {
  const pdfModule = require('pdf-parse');
  console.log('pdf-parse loaded successfully');
  console.log('pdf-parse type:', typeof pdfModule);
  console.log('pdf-parse keys:', Object.keys(pdfModule));
} catch (error) {
  console.error('pdf-parse error:', error.message);
}

console.log('Test completed');
