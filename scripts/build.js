const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function renameJsToMjs(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      renameJsToMjs(fullPath);
    } else if (file.endsWith('.js')) {
      const mjsPath = fullPath.replace(/\.js$/, '.mjs');
      // Replace references to local modules in ESM outputs
      let content = fs.readFileSync(fullPath, 'utf8');
      content = content.replace(/(from\s+['"]\.\.?\/[^'"]+)\.js(['"])/g, '$1.mjs$2');
      fs.writeFileSync(mjsPath, content);
      fs.unlinkSync(fullPath);
    }
  }
}

console.log('Cleaning old builds...');
cleanDir(path.join(__dirname, '../dist'));

console.log('Compiling CommonJS (CJS)...');
execSync('npx --no-install tsc -p tsconfig.cjs.json', { stdio: 'inherit' });

console.log('Compiling ES Modules (ESM)...');
execSync('npx --no-install tsc -p tsconfig.esm.json', { stdio: 'inherit' });
renameJsToMjs(path.join(__dirname, '../dist/esm'));

console.log('Build completed successfully!');
