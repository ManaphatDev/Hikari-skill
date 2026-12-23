// Runs uiscan on edited UI files. Exit 2 hands the findings (severity 3+) back to the agent.
// Never blocks on its own failure: no Python, unreadable input or a missing file all exit 0.
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = /\.(html?|css|scss|jsx|tsx|vue|svelte)$/i;
const scan = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'ui', 'references', 'review', 'scripts', 'uiscan.py');

let input;
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { process.exit(0); }
const list = join(tmpdir(), `ui-craft-${String(input.session_id || 'none').replace(/[^\w-]/g, '')}.txt`);

function findings(files) {
  for (const py of ['python3', 'python', 'py']) {
    const r = spawnSync(py, [scan, ...files, '--min-sev', '3'], { encoding: 'utf8' });
    if (r.error) continue;
    if (r.status === 1) return r.stdout.trim();
    if (r.status === 0) return '';
  }
  return '';
}

let files = [];
if (process.argv[2] === 'edit') {
  const f = input.tool_input?.file_path;
  if (f && UI.test(f)) {
    const abs = resolve(input.cwd || '.', f);
    if (existsSync(abs)) { files = [abs]; try { appendFileSync(list, abs + '\n'); } catch {} }
  }
} else if (!input.stop_hook_active && existsSync(list)) {
  files = [...new Set(readFileSync(list, 'utf8').split('\n').filter(Boolean))].filter(existsSync);
  try { rmSync(list); } catch {}
}
if (!files.length) process.exit(0);
const out = findings(files);
if (!out) process.exit(0);
process.stderr.write(`ui-craft scan found problems to fix or explain:\n${out.slice(0, 4000)}\n`);
process.exit(2);
