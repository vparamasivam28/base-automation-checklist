import { normaliseAnswers, type Answers } from './scoring';

const PROGRESS_KEY = 'base_automation_assessment_v1';
const PREFERENCE_KEY = 'base_automation_assessment_save_v1';
const RECEIPT_KEY = 'base_checklist_submission_v1';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const RECEIPT_MAX_AGE = 24 * 60 * 60 * 1000;

interface Progress { version: 1; savedAt: number; answers: Answers }
type SubmissionIntent = 'pdf' | 'assessment';
interface Receipt { intent: SubmissionIntent; at: number }

// These fallbacks survive route remounts but never leave this browser tab.
let memoryPreference = true;
let preferenceOverride: boolean | undefined;
let memoryProgress: Progress | null = null;
let progressPending = false;
let progressClearPending = false;
let memoryReceipt: Receipt | null = null;
let receiptPending = false;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isFresh = (timestamp: unknown, maxAge: number): timestamp is number =>
  typeof timestamp === 'number' && Number.isFinite(timestamp) && timestamp >= 0
  && timestamp <= Date.now() && Date.now() - timestamp < maxAge;

export function validateAnswers(value: unknown): Answers { return normaliseAnswers(value); }

export function getProgressPreference(): boolean {
  // A failed write must not let an old stored `true` override a new opt-out.
  if (preferenceOverride !== undefined) return preferenceOverride;
  try {
    const stored = localStorage.getItem(PREFERENCE_KEY);
    if (stored === 'true' || stored === 'false') memoryPreference = stored === 'true';
    else if (stored !== null) localStorage.removeItem(PREFERENCE_KEY);
  } catch { /* Retain this tab's last explicit preference when storage is blocked. */ }
  return memoryPreference;
}

export function setProgressPreference(enabled: boolean): boolean {
  memoryPreference = enabled === true;
  let persisted = false;
  try {
    localStorage.setItem(PREFERENCE_KEY, String(memoryPreference));
    preferenceOverride = undefined;
    persisted = true;
  } catch { preferenceOverride = memoryPreference; }
  if (!memoryPreference) clearProgress();
  return persisted;
}

export function clearProgress(): boolean {
  memoryProgress = null;
  progressPending = false;
  progressClearPending = true;
  try {
    localStorage.removeItem(PROGRESS_KEY);
    progressClearPending = false;
    return true;
  } catch { return false; }
}

function currentMemoryProgress(): Progress | null {
  if (memoryProgress && !isFresh(memoryProgress.savedAt, MAX_AGE)) {
    memoryProgress = null;
    progressPending = false;
  }
  return memoryProgress;
}

function readProgress(): Progress | null {
  if (progressClearPending && !clearProgress()) return null;
  const fallback = currentMemoryProgress();
  // A newer answer edit that could not be persisted wins over an older disk copy.
  if (progressPending && fallback) return fallback;
  let raw: string | null;
  try { raw = localStorage.getItem(PROGRESS_KEY); }
  catch { return fallback; }
  if (raw === null) { memoryProgress = null; return null; }
  try {
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved) || saved.version !== 1 || !isFresh(saved.savedAt, MAX_AGE)
      || !isRecord(saved.answers)) {
      clearProgress();
      return null;
    }
    const answers = validateAnswers(saved.answers);
    if (Object.keys(answers).length === 0) { clearProgress(); return null; }
    const clean: Progress = { version: 1, savedAt: saved.savedAt, answers };
    memoryProgress = clean;
    // Drop unknown fields/answers without extending the original expiry.
    if (JSON.stringify(clean) !== raw) {
      try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(clean)); }
      catch { progressPending = true; }
    }
    return clean;
  } catch {
    clearProgress();
    return null;
  }
}

export function loadProgress(): Answers {
  if (!getProgressPreference()) { clearProgress(); return {}; }
  return { ...(readProgress()?.answers ?? {}) };
}

export function saveProgress(input: Answers): boolean {
  if (!getProgressPreference()) { clearProgress(); return false; }
  const answers = validateAnswers(input);
  if (Object.keys(answers).length === 0) return clearProgress();
  const previous = readProgress();
  // React effects and route remounts must not turn a 30-day expiry into forever.
  const unchanged = previous && JSON.stringify(previous.answers) === JSON.stringify(answers);
  const saved: Progress = { version: 1, savedAt: unchanged ? previous.savedAt : Date.now(), answers };
  memoryProgress = saved;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(saved));
    progressPending = false;
    return true;
  } catch { progressPending = true; return false; }
}

function readReceipt(): Receipt | null {
  if (memoryReceipt && !isFresh(memoryReceipt.at, RECEIPT_MAX_AGE)) {
    memoryReceipt = null;
    receiptPending = false;
  }
  if (receiptPending && memoryReceipt) return memoryReceipt;
  let raw: string | null;
  try { raw = sessionStorage.getItem(RECEIPT_KEY); }
  catch { return memoryReceipt; }
  if (raw === null) { memoryReceipt = null; return null; }
  try {
    const value: unknown = JSON.parse(raw);
    if (isRecord(value) && (value.intent === 'pdf' || value.intent === 'assessment') && isFresh(value.at, RECEIPT_MAX_AGE)) {
      memoryReceipt = { intent: value.intent, at: value.at };
      return memoryReceipt;
    }
  } catch { /* Malformed receipts do not unlock UI. */ }
  memoryReceipt = null;
  receiptPending = false;
  try { sessionStorage.removeItem(RECEIPT_KEY); } catch { /* Storage may be unavailable. */ }
  return null;
}

/** UI receipt only: no contact details; it never authenticates a download. */
export function rememberSubmission(intent: SubmissionIntent): SubmissionIntent {
  if (intent !== 'pdf' && intent !== 'assessment') throw new TypeError('Unsupported submission intent');
  const effectiveIntent = readReceipt()?.intent === 'assessment' ? 'assessment' : intent;
  const receipt: Receipt = { intent: effectiveIntent, at: Date.now() };
  memoryReceipt = receipt;
  try {
    sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(receipt));
    receiptPending = false;
  } catch { receiptPending = true; }
  return effectiveIntent;
}

export function hasSubmission(intent?: 'assessment'): boolean {
  const receipt = readReceipt();
  return Boolean(receipt && (!intent || receipt.intent === intent));
}
