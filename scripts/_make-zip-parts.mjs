import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const src = 'E:/Projetos OP/da4f28ef-2f6a-491c-8706-e55ff202b898';
const tmpBase = 'C:/Users/Ian/AppData/Local/Temp/opencode';
const stage1 = path.join(tmpBase, 'biano-p1');
const stage2 = path.join(tmpBase, 'biano-p2');

for (const d of [stage1, stage2]) {
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
}

function robocopy(from, to) {
  execSync(`robocopy "${from.replace(/\//g,'\\')}" "${to.replace(/\//g,'\\')}" /E /NFL /NDL /NJH /NJS /NC /NS /NP /XD ".od-skills" ".open-design" "RECON"`, { stdio: 'pipe' });
}

// copy project to stage1
try { robocopy(src, stage1); } catch (e) { /* robocopy exit codes 0-7 are ok */ }

const m1 = path.join(stage1, 'assets', 'menu-1');
const files = fs.readdirSync(m1).filter(f => f.endsWith('.jpg')).sort();
const keep69 = files.slice(0, 69);
const part2m1 = files.slice(69);
console.log('part1 keep m1:', keep69.length);
console.log('part2 gets m1:', part2m1.length);

// build part2: copy full project to stage2
try { robocopy(src, stage2); } catch (e) { /* */ }

// trim part2: remove all m1 except part2m1
const m1p2 = path.join(stage2, 'assets', 'menu-1');
for (const f of fs.readdirSync(m1p2)) {
  if (f.endsWith('.jpg') && !part2m1.includes(f)) fs.rmSync(path.join(m1p2, f));
}
// remove menu2 from part1
fs.rmSync(path.join(stage1, 'assets', 'menu-2'), { recursive: true, force: true });
// remove menu1 extras from part1 already done? part1 came from full copy but we kept 69 in stage1 — wait: we copied full src to stage1 then removed menu-2 and removed extra m1 from stage1 (kept 69 means removed the rest) — yes: part2m1 are the 6; so stage1 must have only keep69, and menu2 removed
// fix: in stage1 we copied full src (all m1 75 + menu2). So remove menu2, and remove part2m1 files from m1
for (const f of part2m1) {
  fs.rmSync(path.join(m1, f), { force: true });
}
console.log('part1 m1 now:', fs.readdirSync(m1).filter(f=>f.endsWith('.jpg')).length);
console.log('part2 m1 now:', fs.readdirSync(m1p2).filter(f=>f.endsWith('.jpg')).length);
console.log('part2 has menu2:', fs.existsSync(path.join(stage2,'assets','menu-2')));
