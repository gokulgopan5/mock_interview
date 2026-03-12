// Final test of PDF parsing with proper PDF
const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch').default;

async function finalTest() {
  console.log('🎯 Final PDF parsing test...\n');
  
  try {
    // Create a very simple valid PDF
    const pdfContent = Buffer.from(`%PDF-1.1
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>endobj
4 0 obj<</Length 21>>stream
BT/F1 12 Tf 72 720 Td(Test Resume)Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
xref
0 6
0000000000 65535 f 
0000000025 00000 n 
0000000074 00000 n 
0000000139 00000 n 
0000000254 00000 n 
0000000323 00000 n 
trailer<</Size 6/Root 1 0 R>>
startxref
396
%%EOF`);
    
    const form = new FormData();
    form.append('file', pdfContent, {
      filename: 'resume.pdf',
      contentType: 'application/pdf'
    });
    
    console.log('📤 Sending to API...');
    
    const response = await fetch('http://localhost:3000/api/ats/analyze', {
      method: 'POST',
      body: form,
      headers: form.getHeaders()
    });
    
    const result = await response.json();
    
    console.log('📥 Status:', response.status);
    console.log('📥 Response:', result);
    
    if (result.ok) {
      console.log('\n🎉 SUCCESS! PDF parsing is working!');
      console.log('✅ Extracted text:', result.data?.text?.substring(0, 100));
      console.log('\n🚀 Your CV analysis feature is ready!');
    } else {
      console.log('\n❌ Error:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

finalTest();
