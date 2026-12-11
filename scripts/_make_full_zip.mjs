import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';

const src = process.cwd();
const tmp = path.join(os.tmpdir(), 'opencode-cafebiano-full');
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
fs.mkdirSync(tmp, { recursive: true });

const skip = new Set([
  'cafe-biano-site-part1.zip',
  'cafe-biano-site-part2.zip',
  'cafe-biano-parte-1.zip',
  'cafe-biano-parte-2.zip',
  'cafe-biano-site-completo.zip',
  'parte-1',
  'parte-2',
]);

for (const name of fs.readdirSync(src)) {
  if (skip.has(name)) continue;
  const s = path.join(src, name);
  const d = path.join(tmp, name);
  const st = fs.statSync(s);
  if (st.isDirectory()) {
    try {
      execSync(`robocopy "${s}" "${d}" /E /NFL /NDL /NJH /NJS /NC /NS /NP`, { stdio: 'pipe' });
    } catch (e) {
      // robocopy exit codes 0-7 are ok
    }
  } else {
    fs.copyFileSync(s, d);
  }
}

const zip = path.join(src, 'cafe-biano-site-completo.zip');
try { fs.rmSync(zip, { force: true }); } catch {}
const ps = `Compress-Archive -Path "${tmp.replace(/\\/g, '\\\\')}\\*" -DestinationPath "${zip.replace(/\\/g, '\\\\')}" -Force`;
execSync(`powershell -NoProfile -Command "${ps.replace(/"/g, '\\"')}"`, { stdio: 'inherit' });
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
console.log('done:', zip);
