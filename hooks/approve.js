// CLI used by the orchestrator to record phase state and human decisions.
// Usage: node hooks/approve.js <phase> <status> [--reviewer NAME] [--comment TEXT] [--artifact PATH]...
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, PHASES, STATUSES, readApprovals, writeApprovals, updateProgressTable, appendLog } from './phases.js';

const [phase, status, ...rest] = process.argv.slice(2);

// Archive the current run to docs/<ticket>/approvals.snapshot.json and reset every phase to pending.
function archiveAndReset(data) {
  if (data.ticket) {
    const prev = path.join(ROOT, 'docs', data.ticket);
    fs.mkdirSync(prev, { recursive: true });
    fs.writeFileSync(path.join(prev, 'approvals.snapshot.json'), JSON.stringify(data, null, 2) + '\n');
  }
  for (const { phase: ph } of PHASES) data.phases[ph] = { status: 'pending', iteration: 0, artifacts: [], jira: [], reviewer: null, decidedAt: null, comments: [] };
}

// --init <KEY>: start (or resume) a run for a Jira ticket. A different ticket gets a fresh pipeline.
if (phase === '--init') {
  const key = status;
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(key ?? '')) { console.error(`Invalid Jira key: ${key}`); process.exit(1); }
  const data = readApprovals();
  fs.mkdirSync(path.join(ROOT, 'docs', key), { recursive: true });
  if (data.ticket === key) { console.log(`Resuming ${key}`); process.exit(0); }
  archiveAndReset(data);
  data.ticket = key;
  writeApprovals(data);
  updateProgressTable(data);
  appendLog(`ticket ${key} initialised (docs/${key}/)`);
  console.log(`Initialised ${key}: all phases pending, docs/${key}/ created`);
  process.exit(0);
}

// --reset: close the current run (after documentation approval) and leave a clean, ticket-less pipeline.
if (phase === '--reset') {
  const data = readApprovals();
  const was = data.ticket ?? 'untracked run';
  archiveAndReset(data);
  delete data.ticket;
  writeApprovals(data);
  updateProgressTable(data);
  appendLog(`pipeline reset after ${was}; all gates cleared`);
  console.log(`Reset: ${was} archived, all phases pending`);
  process.exit(0);
}

if (!PHASES.some((p) => p.phase === phase) || !STATUSES.includes(status)) {
  console.error(`Usage: node hooks/approve.js <${PHASES.map((p) => p.phase).join('|')}> <${STATUSES.join('|')}> [--reviewer N] [--comment T] [--artifact P]\n       node hooks/approve.js --init <JIRA-KEY> | --reset`);
  process.exit(1);
}

const opts = { artifact: [], comment: [], jira: [] };
for (let i = 0; i < rest.length; i += 2) {
  const key = rest[i].replace(/^--/, '');
  if (key === 'artifact' || key === 'comment' || key === 'jira') opts[key].push(rest[i + 1]);
  else opts[key] = rest[i + 1];
}

const data = readApprovals();
const entry = data.phases[phase];
entry.status = status;
if (status === 'in_progress') entry.iteration += 1;
if (opts.artifact.length) entry.artifacts = [...new Set([...entry.artifacts, ...opts.artifact])];
if (opts.jira.length) {
  const bad = opts.jira.filter((k) => !/^[A-Z][A-Z0-9]+-\d+$/.test(k));
  if (bad.length) { console.error(`Invalid Jira key(s): ${bad.join(', ')}`); process.exit(1); }
  entry.jira = [...new Set([...(entry.jira ?? []), ...opts.jira])];
}
if (opts.comment.length) entry.comments.push(...opts.comment);
if (['approved', 'revision_requested', 'rejected'].includes(status)) {
  entry.reviewer = opts.reviewer ?? entry.reviewer;
  entry.decidedAt = new Date().toISOString();
}

writeApprovals(data);
updateProgressTable(data);
appendLog(`${phase} -> ${status}${opts.reviewer ? ` (by ${opts.reviewer})` : ''}${opts.comment.length ? `: ${opts.comment.join('; ')}` : ''}`);
console.log(`${phase}: ${status} (iteration ${entry.iteration})`);
