// Debug the exact import used in API
async function debugApiImport() {
  console.log('🔍 Debugging API import...\n');
  
  try {
    // Test the exact import from API route
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    console.log('✅ Import successful');
    console.log('pdfjs type:', typeof pdfjs);
    console.log('getDocument type:', typeof pdfjs.getDocument);
    
    if (typeof pdfjs.getDocument === 'function') {
      console.log('✅ getDocument is available');
    } else {
      console.log('❌ getDocument is not available');
      console.log('Available keys:', Object.keys(pdfjs));
    }
    
  } catch (error) {
    console.error('❌ Import failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

debugApiImport();
