// Check what's actually exported from pdf-parse
async function checkActualFunction() {
  console.log('🔍 Checking actual pdf-parse exports...\n');
  
  try {
    // Check both require and import
    const pdfRequire = require("pdf-parse");
    console.log('require("pdf-parse") type:', typeof pdfRequire);
    console.log('require("pdf-parse") keys:', Object.keys(pdfRequire));
    
    // Check if there's a default export
    const pdfModule = await import("pdf-parse");
    console.log('import("pdf-parse") type:', typeof pdfModule);
    console.log('import("pdf-parse") default:', typeof pdfModule.default);
    console.log('import("pdf-parse") keys:', Object.keys(pdfModule));
    
    // Try to find the actual parsing function
    if (pdfRequire.default && typeof pdfRequire.default === 'function') {
      console.log('✅ Found function in pdfRequire.default');
    } else if (pdfModule.default && typeof pdfModule.default === 'function') {
      console.log('✅ Found function in pdfModule.default');
    } else {
      console.log('❌ No function found');
    }
    
  } catch (error) {
    console.error('❌ Check failed:', error.message);
  }
}

checkActualFunction();
