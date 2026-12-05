const fs = require('node:fs');
const path = require('node:path');
const AdmZip = require('adm-zip');

const root = process.cwd();
const chunkDir = path.join(root, 'source-data');
const chunkNames = [
  ...Array.from({ length: 9 }, (_, index) => `chunk-${index}.txt`),
  'chunk-9a.txt',
  'chunk-9b.txt',
  'chunk-9c.txt',
  'chunk-9d.txt',
  'chunk-9e.txt',
  'chunk-9f.txt',
  'chunk-9g.txt',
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

if (!fs.existsSync(path.join(root, 'app', 'page.jsx')) || !fs.existsSync(path.join(root, 'app', 'api'))) {
  throw new Error('ImmuniTrack source extraction failed: app source was not found.');
}
console.log('ImmuniTrack source files prepared for build.');
