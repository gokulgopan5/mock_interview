// Check available methods on PDFParse instance
async function checkPdfMethods() {
  console.log('🔍 Checking PDFParse instance methods...\n');
  
  try {
    const pdfModule = await import("pdf-parse");
    const PDFParse = pdfModule.PDFParse;
    const pdfParser = new PDFParse({});
    
    console.log('pdfParser:', pdfParser);
    console.log('pdfParser.__proto__:', pdfParser.__proto__);
    console.log('Object.getOwnPropertyNames(pdfParser):', Object.getOwnPropertyNames(pdfParser));
    console.log('Object.getOwnPropertyNames(pdfParser.__proto__):', Object.getOwnPropertyNames(pdfParser.__proto__));
    
  } catch (error) {
    console.error('❌ Check failed:', error.message);
  }
}

checkPdfMethods();
