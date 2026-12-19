const { spawnSync } = require('child_process');

function checkCmd(cmd, args) {
  try {
    const r = spawnSync(cmd, args, { encoding: 'utf8' });
    if (r.error) return false;
    if (typeof r.status === 'number' && r.status !== 0) return true; // some tools return non-zero for -v
    return Boolean(r.stdout || r.stderr);
  } catch (e) {
    return false;
  }
}

const pdftoppm = checkCmd('pdftoppm', ['-v']);
const tesseract = checkCmd('tesseract', ['--version']);
console.log('pdftoppm:', pdftoppm ? 'found' : 'not found');
console.log('tesseract:', tesseract ? 'found' : 'not found');

if (!pdftoppm || !tesseract) {
  console.log('\nNative OCR tools not fully available. The server will use cloud OCR fallback.');
  process.exit(1);
}
console.log('\nNative OCR tools available. Native OCR will be used when appropriate.');
process.exit(0);