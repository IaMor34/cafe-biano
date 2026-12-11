import fs from 'node:fs';
import path from 'node:path';

const base = 'C:/Users/Ian/AppData/Local/Temp/opencode/biano-zip2';
const menu1 = path.join(base, 'assets', 'menu-1');
const files = fs.readdirSync(menu1).filter(f => f.endsWith('.jpg')).sort();
const toRemove = files.slice(69); // keep first 69, remove rest (6 files)
for (const f of toRemove) {
  fs.rmSync(path.join(menu1, f), { force: true });
}
const menu2 = path.join(base, 'assets', 'menu-2');
if (fs.existsSync(menu2)) fs.rmSync(menu2, { recursive: true, force: true });
console.log('kept m1:', fs.readdirSync(menu1).length, 'removed:', toRemove.length, 'menu2 removed:', !fs.existsSync(menu2));
