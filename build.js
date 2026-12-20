// Build script for BarForge Studio (self-contained offline HTML + Android WebView asset)
const fs = require('fs');
const path = require('path');

const SRC_ORIGINAL = process.env.BARFORGE_DICT_SOURCE || '';
const DIR = __dirname;
const DICT_CACHE = path.join(DIR, 'dict-extract.js');

function extractDict() {
  if (fs.existsSync(DICT_CACHE)) {
    return fs.readFileSync(DICT_CACHE, 'utf8');
  }
  if (!SRC_ORIGINAL || !fs.existsSync(SRC_ORIGINAL)) {
    throw new Error('Missing dict-extract.js. Ensure dict-extract.js is present or set BARFORGE_DICT_SOURCE.');
  }
  const orig = fs.readFileSync(SRC_ORIGINAL, 'utf8');
  const lines = orig.split(/\r?\n/);
  const rawGroupsLine = lines.find(l => l.startsWith('const rawGroups='));
  const licensesLine = lines.find(l => l.startsWith('const licenses='));
  if (!rawGroupsLine || !licensesLine) {
    throw new Error('Could not find rawGroups or licenses in original HTML');
  }
  const extracted = rawGroupsLine + '\n' + licensesLine + '\n';
  fs.writeFileSync(DICT_CACHE, extracted, 'utf8');
  return extracted;
}

function build({ android = false } = {}) {
  const dictCode = extractDict();
  const htmlTemplate = fs.readFileSync(path.join(DIR, 'src', 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(DIR, 'src', 'styles.css'), 'utf8');
  const js = fs.readFileSync(path.join(DIR, 'src', 'app.js'), 'utf8');

  let out = htmlTemplate
    .replace('/*__STYLES__*/', () => css)
    .replace('/*__DICT__*/', () => dictCode)
    .replace('/*__APP__*/', () => js);

  if (android) {
    out = out.replace('const ANDROID=false;', 'const ANDROID=true;');
  }

  const outPath = android
    ? path.join(DIR, 'android', 'app', 'src', 'main', 'assets', 'index.html')
    : path.join(DIR, 'barforge-studio.html');

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, out, 'utf8');
  const kb = (Buffer.byteLength(out, 'utf8') / 1024).toFixed(1);
  console.log(`Built ${outPath} (${kb} KB)`);
}

if (require.main === module) {
  const isAndroid = process.argv.includes('--android');
  build({ android: isAndroid });
}
