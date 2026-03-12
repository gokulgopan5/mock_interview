// Final debug of pdf-parse
const pdfParse = require('pdf-parse');

console.log('🔍 Final debug of pdf-parse...\n');
console.log('Type:', typeof pdfParse);
console.log('Has default:', !!pdfParse.default);
console.log('Keys:', Object.keys(pdfParse));

// Try to find the actual function
let actualFunction = null;

if (typeof pdfParse === 'function') {
  actualFunction = pdfParse;
} else if (pdfParse.default && typeof pdfParse.default === 'function') {
  actualFunction = pdfParse.default;
} else {
  // Check all properties for a function
  for (const [key, value] of Object.entries(pdfParse)) {
    if (typeof value === 'function' && key.toLowerCase().includes('pdf')) {
      console.log(`Found potential function: ${key}`);
      actualFunction = value;
      break;
    }
  }
}

if (actualFunction) {
  console.log('✅ Found PDF parsing function!');
  console.log('Function name:', actualFunction.name);
  console.log('Function length:', actualFunction.length);
} else {
  console.log('❌ No PDF parsing function found');
}
