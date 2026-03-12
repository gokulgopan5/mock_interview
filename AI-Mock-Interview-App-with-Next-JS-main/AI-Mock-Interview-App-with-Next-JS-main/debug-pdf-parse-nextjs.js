// Debug pdf-parse in Next.js environment
console.log('🔍 Debugging pdf-parse in Next.js...\n');

const pdfParse = require('pdf-parse');
console.log('pdf-parse type:', typeof pdfParse);
console.log('pdf-parse:', pdfParse);
console.log('pdf-parse keys:', Object.keys(pdfParse));

// Check if there's a default export
if (pdfParse.default) {
  console.log('pdf-parse.default type:', typeof pdfParse.default);
  console.log('pdf-parse.default:', pdfParse.default);
}

// Check all properties
for (const [key, value] of Object.entries(pdfParse)) {
  if (typeof value === 'function') {
    console.log(`Function found: ${key} - ${value.name}`);
  }
}
