import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const htmls = ['index.html', 'cardapio/index.html'];
const missing = [];
for (const h of htmls) {
  const s = fs.readFileSync(path.join(root, h), 'utf8');
  const re = /\b(?:href|src)=(["'])([^"']+)\1/g;
  let m;
  while ((m = re.exec(s))) {
    const u = m[2];
    if (/^(https?:|mailto:|tel:|wa\.me|#|javascript:)/i.test(u) || u.startsWith('//')) continue;
    const dir = path.dirname(path.join(root, h));
    const full = path.resolve(dir, u);
    if (!fs.existsSync(full)) missing.push({ file: h, url: u, resolved: full });
  }
}
if (missing.length) {
  console.log('MISSING:', missing.length);
  console.log(missing.slice(0, 30));
} else {
  console.log('OK: all local href/src refs in HTML exist');
}
