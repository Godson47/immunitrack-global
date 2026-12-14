const fs = require('node:fs');
const path = require('node:path');
const AdmZip = require('adm-zip');

const root = process.cwd();
const chunkDir = path.join(root, 'source-data');
const chunkNames = [
  ...'abcdefgh'.split('').map((letter) => `chunk-0${letter}.txt`),
  ...Array.from({ length: 8 }, (_, index) => `chunk-${index + 1}.txt`),
  ...'abcdefg'.split('').map((letter) => `chunk-9${letter}.txt`),
];
const encoded = chunkNames
  .map((name) => fs.readFileSync(path.join(chunkDir, name), 'utf8').trim())
  .join('');

if (encoded.length !== 39104) {
  throw new Error(`ImmuniTrack source payload length mismatch: expected 39104, got ${encoded.length}`);
}

const archive = Buffer.from(encoded, 'base64');
if (archive.length !== 29327) {
  throw new Error(`ImmuniTrack source archive length mismatch: expected 29327, got ${archive.length}`);
}

new AdmZip(archive).extractAllTo(root, true);

// Preserve the original application page and stylesheet before the public homepage
// overlay is applied. This keeps the previous administration interface available at /admin.
const appDir = path.join(root, 'app');
const originalPagePath = path.join(appDir, 'page.jsx');
const originalCssPath = path.join(appDir, 'globals.css');
const preservedPagePath = path.join(appDir, 'original-admin-page.jsx');
const preservedCssPath = path.join(appDir, 'original-admin.css');
if (fs.existsSync(originalPagePath) && fs.existsSync(originalCssPath)) {
  let originalPage = fs.readFileSync(originalPagePath, 'utf8');
  if (!fs.existsSync(preservedPagePath)) {
    if (originalPage.startsWith('"use client";')) {
      originalPage = originalPage.replace('"use client";', '"use client";\\nimport "./original-admin.css";');
    } else if (originalPage.startsWith("'use client';")) {
      originalPage = originalPage.replace("'use client';", "'use client';\\nimport './original-admin.css';");
    } else {
      originalPage = "import './original-admin.css';\\n" + originalPage;
    }
    fs.writeFileSync(preservedPagePath, originalPage, 'utf8');
    fs.copyFileSync(originalCssPath, preservedCssPath);
  }
}

// Apply maintained feature files after extracting the original application bundle.
const overlayDir = path.join(root, 'feature-overlay');
if (fs.existsSync(overlayDir)) {
  const copyOverlay = (source, destination) => {
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
      const from = path.join(source, entry.name);
      const to = path.join(destination, entry.name);
      if (entry.isDirectory()) {
        fs.mkdirSync(to, { recursive: true });
        copyOverlay(from, to);
      } else {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
      }
    }
  };
  copyOverlay(overlayDir, root);
}

if (!fs.existsSync(path.join(root, 'app', 'page.jsx')) || !fs.existsSync(path.join(root, 'app', 'api'))) {
  throw new Error('ImmuniTrack source extraction failed: app source was not found.');
}
console.log('ImmuniTrack source files prepared for build.');
