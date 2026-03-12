// Try the simplest possible pdf-parse usage
async function simplePdfTest() {
  console.log('🔍 Simple pdf-parse test...\n');
  
  try {
    // Try the most basic approach - maybe the issue is with the version
    const pdfParse = require('pdf-parse/pdf-parse.js');
    console.log('Direct require type:', typeof pdfParse);
    
    if (typeof pdfParse === 'function') {
      console.log('✅ Found function!');
    }
    
  } catch (e) {
    console.log('Direct require failed:', e.message);
  }
  
  try {
    // Maybe try dynamic import with .default
    const module = await import('pdf-parse');
    console.log('Module keys:', Object.keys(module));
    
    // Check if there's a hidden function
    for (const [key, value] of Object.entries(module)) {
      if (typeof value === 'function' && key !== 'getException') {
        console.log(`✅ Found function: ${key}`);
        
        // Test if this function can parse PDF
        if (key === 'PDFParse') {
          console.log('Testing PDFParse function...');
          try {
            const instance = new value({});
            console.log('PDFParse instance created');
          } catch (e) {
            console.log('PDFParse instantiation failed:', e.message);
          }
        }
      }
    }
    
  } catch (e) {
    console.log('Dynamic import failed:', e.message);
  }
  
  // Let's also check if we need to install a different version
  console.log('\n📦 Maybe we need a different approach...');
  console.log('Current pdf-parse version might be incompatible');
  console.log('Consider using pdfjs-dist or a different PDF library');
}

simplePdfTest();
