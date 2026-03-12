// Debug PDFParse instance methods
const pdfModule = require('pdf-parse');
const PDFParse = pdfModule.PDFParse;

console.log('🔍 Debugging PDFParse instance methods...\n');

const pdfParser = new PDFParse({});
console.log('PDFParse instance:', pdfParser);
console.log('Instance type:', typeof pdfParser);
console.log('Instance methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(pdfParser)));

// Look for any method that might parse
const proto = Object.getPrototypeOf(pdfParser);
const allMethods = Object.getOwnPropertyNames(proto);
console.log('\nAll methods:', allMethods);

// Look for parse-related methods
const parseMethods = allMethods.filter(name => 
  name.toLowerCase().includes('parse') || 
  name.toLowerCase().includes('buffer') ||
  name.toLowerCase().includes('load')
);
console.log('Parse-related methods:', parseMethods);

// Try each method to see what works
for (const methodName of parseMethods) {
  if (typeof pdfParser[methodName] === 'function') {
    console.log(`✅ Found method: ${methodName}`);
  }
}
