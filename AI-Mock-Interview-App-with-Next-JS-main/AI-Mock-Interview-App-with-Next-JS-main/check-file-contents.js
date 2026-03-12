// Check what's actually in the pdf-parse files
const fs = require('fs');
const path = require('path');

function checkFile(filePath) {
  console.log(`\n📁 Checking: ${filePath}`);
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      console.log('File exists, first 500 chars:');
      console.log(content.substring(0, 500));
      
      // Look for export patterns
      if (content.includes('module.exports')) {
        console.log('✅ Uses module.exports');
      }
      if (content.includes('export')) {
        console.log('✅ Uses ES export');
      }
    } else {
      console.log('❌ File does not exist');
    }
  } catch (e) {
    console.log('❌ Error reading file:', e.message);
  }
}

// Check the main files
const basePath = './node_modules/pdf-parse';
checkFile(path.join(basePath, 'dist/pdf-parse/cjs/index.cjs'));
checkFile(path.join(basePath, 'dist/node/cjs/index.cjs'));
checkFile(path.join(basePath, 'package.json'));
