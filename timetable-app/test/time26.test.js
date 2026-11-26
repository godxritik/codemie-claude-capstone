import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// TIME-26 is UI-only (congrats message) but we can still lock in the domain rule:
// "last remaining incomplete task for today" == after marking a task done,
// there are 0 remaining incomplete non-break entries for that date.

const PORT = 3997;
const ORIGIN = `http://127.0.0.1:${PORT}`;
let server;

const call = async (p, method = 'GET', body) => {
  const res = await fetch(`${ORIGIN}/api${p}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
};

const add = (date, title, start, end, category = 'general') => call('/entries', 'POST', { date, title, start, end, category });

const remainingIncompleteTasks = async (date) => {
  const list = (await call(`/entries?date=${date}`)).data;
  return list.filter((e) => e.category !== 'break' && !e.done).length;
};

before(async () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  server = spawn(process.execPath, ['--no-warnings', 'server.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(PORT), DB_FILE: ':memory:' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.stdout.on('data', (d) => String(d).includes('running') && resolve());
  });
});

after(() => server.kill());

test('TIME-26: remaining incomplete task count reaches zero only after the last task is marked done', async () => {
  const date = '2040-01-01';
  const a = (await add(date, 'Task A', '09:00', '10:00', 'work')).data;
  const b = (await add(date, 'Task B', '10:00', '11:00', 'study')).data;
  await add(date, 'Break', '11:00', '11:10', 'break');

  assert.equal(await remainingIncompleteTasks(date), 2);

  // Complete first task => still 1 remaining incomplete => should NOT trigger congrats (AC2)
  assert.equal((await call(`/entries/${a.id}`, 'PATCH', { done: true })).status, 200);
  assert.equal(await remainingIncompleteTasks(date), 1);

  // Complete second task => remaining becomes 0 => congrats eligible (AC1)
  assert.equal((await call(`/entries/${b.id}`, 'PATCH', { done: true })).status, 200);
  assert.equal(await remainingIncompleteTasks(date), 0);
});
