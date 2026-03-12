// Debug pdfreader output
const { PdfReader } = require("pdfreader");

async function debugPdfReader() {
  console.log('🔍 Debugging pdfreader output...\n');
  
  // Test with simple PDF
  const testPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(John Doe\nSoftware Engineer) Tj\nET\nendstream\nendobj\n5 0 obj\n<<\n/Type /Font\n/Subtype /Type1\n/BaseFont /Helvetica\n>>\nendobj\nxref\n0 6\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000204 00000 n\n0000000295 00000 n\ntrailer\n<<\n/Size 6\n/Root 1 0 R\n>>\nstartxref\n396\n%%EOF');
  
  const pdfReader = new PdfReader();
  
  pdfReader.parseBuffer(testPdf, (err, item) => {
    if (err) {
      console.error('❌ Error:', err);
      return;
    }
    
    console.log('✅ Parsed item:', item);
    console.log('Item type:', typeof item);
    console.log('Item keys:', Object.keys(item));
    
    if (item && item.pages) {
      console.log('Pages found:', item.pages.length);
      item.pages.forEach((page, index) => {
        console.log(`Page ${index}:`, page);
        console.log(`Page ${index} text:`, page.text);
      });
    }
  });
}

debugPdfReader();
