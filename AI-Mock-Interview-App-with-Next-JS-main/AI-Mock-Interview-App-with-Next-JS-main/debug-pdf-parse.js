// Debug pdf-parse module structure
async function debugPdfParse() {
  console.log('🔍 Debugging pdf-parse module structure...\n');
  
  try {
    const pdfModule = await import("pdf-parse");
    console.log('pdfModule:', pdfModule);
    console.log('pdfModule.default:', pdfModule.default);
    console.log('typeof pdfModule:', typeof pdfModule);
    console.log('typeof pdfModule.default:', typeof pdfModule.default);
    
    // Also try require
    const pdfRequire = require("pdf-parse");
    console.log('\npdfRequire:', pdfRequire);
    console.log('typeof pdfRequire:', typeof pdfRequire);
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugPdfParse();
