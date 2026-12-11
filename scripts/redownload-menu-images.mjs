import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';

const ROOT = process.cwd();
const mapPath = path.join(ROOT, 'RECON', 'goomer', 'image-map.json');
const menuPath = path.join(ROOT, 'data', 'menu.json');
const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
const menu = JSON.parse(fs.readFileSync(menuPath, 'utf8'));

function download(url, dest) {
  return new Promise((resolve) => {
    const proto = url.startsWith('https') ? https : http;
    const req = proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'image/*' } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return download(res.headers.location, dest).then(resolve);
      }
      if (res.statusCode !== 200) {
        res.resume();
        resolve({ ok: false, status: res.statusCode });
        return;
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        if (buf.length < 2000) { resolve({ ok: false, status: 'tiny' }); return; }
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, buf);
        resolve({ ok: true, bytes: buf.length });
      });
    });
    req.on('error', () => resolve({ ok: false, status: 'err' }));
    req.setTimeout(30000, () => { req.destroy(); resolve({ ok: false, status: 'timeout' }); });
  });
}

let done = 0;
let failed = 0;
const fails = [];

for (const cat of menu.categories) {
  for (const item of cat.items) {
    if (!item.image) continue;
    const id = String(item.id);
    const m = map[id];
    if (!m || !m.img) { failed++; fails.push(id + ' no_map'); continue; }
    const dest = path.join(ROOT, item.image);
    const r = await download(m.img, dest);
    if (r.ok) { done++; }
    else { failed++; fails.push(id + ' ' + (r.status || 'no')); }
    if ((done + failed) % 25 === 0) console.log('progress', done + failed);
  }
}
console.log('DONE', done, 'FAILED', failed);
if (fails.length) console.log(fails.slice(0, 40).join('\n'));