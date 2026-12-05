const fs = require('node:fs');
const path = require('node:path');
const AdmZip = require('adm-zip');

const root = process.cwd();
const chunkDir = path.join(root, 'build-source');
const chunkNames = ['part-00.txt', 'part-01.txt', 'part-02.txt', 'part-03.txt', 'part-04.txt'];
const encoded = chunkNames.map(name => fs.readFileSync(path.join(chunkDir, name), 'utf8').trim()).join('');
const archive = Buffer.from(encoded, 'base64');
if (archive.length < 10000) throw new Error('ImmuniTrack source archive appears incomplete.');
new AdmZip(archive).extractAllTo(root, true);
if (!fs.existsSync(path.join(root, 'app', 'page.jsx')) || !fs.existsSync(path.join(root, 'app', 'api'))) {
  throw new Error('ImmuniTrack source extraction failed: app source was not found.');
}
console.log('ImmuniTrack source files prepared for build.');
