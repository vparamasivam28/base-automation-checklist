import test from 'node:test';
import assert from 'node:assert/strict';

const PROGRESS = 'base_automation_assessment_v1';
const PREFERENCE = 'base_automation_assessment_save_v1';
const RECEIPT = 'base_checklist_submission_v1';
const DAY = 24 * 60 * 60 * 1000;

class FakeStorage {
  values = new Map<string, string>();
  blocked = false;
  failWrites = false;
  getItem(key: string) {
    if (this.blocked) throw new Error('Storage blocked');
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.blocked || this.failWrites) throw new Error('Storage write blocked');
    this.values.set(key, value);
  }
  removeItem(key: string) {
    if (this.blocked || this.failWrites) throw new Error('Storage removal blocked');
    this.values.delete(key);
  }
}

let sequence = 0;
async function freshModule(local = new FakeStorage(), session = new FakeStorage()) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: local });
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: session });
  const storage = await import(`./assessmentStorage.ts?storage-test=${sequence++}`) as typeof import('./assessmentStorage');
  return { storage, local, session };
}

test('progress opt-out persists across a fresh module and prevents future writes', async () => {
  const { storage, local, session } = await freshModule();
  assert.equal(storage.saveProgress({ 1: 'full' }), true);
  assert.equal(storage.setProgressPreference(false), true);
  assert.equal(local.getItem(PROGRESS), null);
  assert.equal(local.getItem(PREFERENCE), 'false');
  const reloaded = (await freshModule(local, session)).storage;
  assert.equal(reloaded.getProgressPreference(), false);
  assert.deepEqual(reloaded.loadProgress(), {});
  assert.equal(reloaded.saveProgress({ 1: 'manual' }), false);
  assert.equal(local.getItem(PROGRESS), null);
});

test('expired, malformed and future-dated progress is removed during load', async () => {
  const { storage, local } = await freshModule();
  const invalid = [
    '{not-json',
    JSON.stringify({ version: 1, savedAt: Date.now() - 30 * DAY, answers: { 1: 'full' } }),
    JSON.stringify({ version: 1, savedAt: Date.now() + DAY, answers: { 1: 'full' } }),
    JSON.stringify({ version: 1, savedAt: Date.now(), answers: ['full'] }),
    JSON.stringify({ version: 2, savedAt: Date.now(), answers: { 1: 'full' } }),
  ];
  for (const raw of invalid) {
    local.setItem(PROGRESS, raw);
    assert.deepEqual(storage.loadProgress(), {});
    assert.equal(local.getItem(PROGRESS), null);
  }
});

test('saved progress contains only known answers and strips malicious values and unrelated fields', async () => {
  const { storage, local } = await freshModule();
  const at = Date.now();
  local.setItem(PROGRESS, JSON.stringify({ version: 1, savedAt: at, email: 'private@example.com', answers: { 1: 'full', '01': 'manual', 2: '<script>', 3: true, 999: 'manual', email: 'private@example.com' } }));
  assert.deepEqual(storage.loadProgress(), { 1: 'full' });
  assert.deepEqual(JSON.parse(local.getItem(PROGRESS)!), { version: 1, savedAt: at, answers: { 1: 'full' } });
});

test('unchanged answers keep their original expiry while an actual edit updates it', async (t) => {
  let now = 1_800_000_000_000;
  t.mock.method(Date, 'now', () => now);
  const { storage, local } = await freshModule();
  storage.saveProgress({ 1: 'full', 2: 'partial' });
  const original = JSON.parse(local.getItem(PROGRESS)!).savedAt;
  now += DAY;
  storage.loadProgress();
  storage.saveProgress({ 2: 'partial', 1: 'full' });
  assert.equal(JSON.parse(local.getItem(PROGRESS)!).savedAt, original);
  now += DAY;
  storage.saveProgress({ 1: 'manual', 2: 'partial' });
  assert.equal(JSON.parse(local.getItem(PROGRESS)!).savedAt, now);
});

test('blocked storage uses memory without overriding an opt-out or resurrecting cleared answers', async () => {
  const { storage, local } = await freshModule();
  storage.setProgressPreference(true);
  storage.saveProgress({ 1: 'full' });
  local.blocked = true;
  assert.equal(storage.saveProgress({ 1: 'partial' }), false);
  assert.deepEqual(storage.loadProgress(), { 1: 'partial' });
  storage.setProgressPreference(false);
  assert.equal(storage.getProgressPreference(), false);
  assert.deepEqual(storage.loadProgress(), {});
  assert.equal(storage.saveProgress({ 1: 'manual' }), false);
  local.blocked = false;
  assert.equal(storage.getProgressPreference(), false);
  assert.deepEqual(storage.loadProgress(), {});
  assert.equal(local.getItem(PROGRESS), null);
});

test('an unsuccessful preference write cannot be overridden by an old saved true value', async () => {
  const { storage, local } = await freshModule();
  storage.setProgressPreference(true);
  local.failWrites = true;
  assert.equal(storage.setProgressPreference(false), false);
  assert.equal(local.getItem(PREFERENCE), 'true');
  assert.equal(storage.getProgressPreference(), false);
  assert.equal(storage.saveProgress({ 1: 'full' }), false);
});

test('a later PDF submission never downgrades an assessment receipt', async () => {
  const { storage, session } = await freshModule();
  assert.equal(storage.rememberSubmission('assessment'), 'assessment');
  assert.equal(storage.rememberSubmission('pdf'), 'assessment');
  assert.equal(storage.hasSubmission(), true);
  assert.equal(storage.hasSubmission('assessment'), true);
  assert.equal(JSON.parse(session.getItem(RECEIPT)!).intent, 'assessment');
});

test('receipt memory fallback keeps assessment access when session storage is blocked', async (t) => {
  let now = 1_800_000_000_000;
  t.mock.method(Date, 'now', () => now);
  const { storage, session } = await freshModule();
  session.blocked = true;
  assert.equal(storage.rememberSubmission('assessment'), 'assessment');
  assert.equal(storage.rememberSubmission('pdf'), 'assessment');
  assert.equal(storage.hasSubmission('assessment'), true);
  now += DAY;
  assert.equal(storage.hasSubmission(), false);
});

test('expired, future and malformed receipts do not unlock results', async () => {
  const { storage, session } = await freshModule();
  for (const raw of [
    'invalid json',
    JSON.stringify({ intent: 'assessment', at: Date.now() - DAY }),
    JSON.stringify({ intent: 'assessment', at: Date.now() + DAY }),
    JSON.stringify({ intent: 'admin', at: Date.now() }),
  ]) {
    session.setItem(RECEIPT, raw);
    assert.equal(storage.hasSubmission(), false);
    assert.equal(session.getItem(RECEIPT), null);
  }
});
