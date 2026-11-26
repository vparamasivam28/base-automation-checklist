import { readFileSync, mkdirSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { brotliDecompressSync } from 'node:zlib';

const source = new URL('../assets/base-d2c-automation-checklist.pdf.br', import.meta.url);
const target = fileURLToPath(new URL('../public/resources/base-d2c-automation-checklist.pdf', import.meta.url));
const expectedSize = 13_528_171;
const expectedHash = '4e864b0915088fa8959ea85a972c9a1680fd38d782578ed98657277dd2d9b490';
const matches = (bytes) => bytes?.length === expectedSize
  && createHash('sha256').update(bytes).digest('hex') === expectedHash;

let existing;
try {
  existing = readFileSync(target);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

if (!matches(existing)) {
  const bytes = brotliDecompressSync(readFileSync(source), { maxOutputLength: expectedSize });
  if (!matches(bytes)) throw new Error('Checklist PDF integrity verification failed.');
  mkdirSync(dirname(target), { recursive: true });
  const temporary = `${target}.${process.pid}.tmp`;
  try {
    writeFileSync(temporary, bytes);
    renameSync(temporary, target);
  } finally {
    rmSync(temporary, { force: true });
  }
  console.log('Restored and verified the original checklist PDF.');
}
