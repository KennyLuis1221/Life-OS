// Execute node publicar.js antes de publicar a raiz do projeto.
const fs = require('node:fs');
process.chdir(__dirname);
const now = new Date().toISOString();
const build = now.slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
const version = JSON.parse(fs.readFileSync('version.json', 'utf8'));
const files = [['index.html', 'BUILD_ID'], ['sw.js', 'BUILD']].map(([file, key]) => {
  const source = fs.readFileSync(file, 'utf8');
  const pattern = new RegExp("const " + key + " = '[^']+';");
  if (!pattern.test(source)) throw new Error('Identificador ausente em ' + file);
  return [file, source.replace(pattern, "const " + key + " = '" + build + "';")];
});
for (const [file, source] of files) fs.writeFileSync(file, source);
fs.writeFileSync('version.json', JSON.stringify({...version, build, publishedAt: now}, null, 2) + '\n');
