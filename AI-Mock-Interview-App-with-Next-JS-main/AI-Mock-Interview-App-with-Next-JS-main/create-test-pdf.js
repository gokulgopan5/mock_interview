// Create a proper test PDF
function createTestPdf() {
  // Create a minimal valid PDF
  const pdf = `%PDF-1.1
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 55
>>
stream
BT
/F1 12 Tf
72 700 Td
(John Doe) Tj
0 -20 Td
(Software Engineer) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000015 00000 n 
0000000066 00000 n 
0000000131 00000 n 
0000000254 00000 n 
0000000349 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
412
%%EOF`;

  return Buffer.from(pdf);
}

module.exports = { createTestPdf };
