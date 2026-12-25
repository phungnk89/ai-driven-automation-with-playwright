#!/usr/bin/env node
/**
 * Verifies that every spec/ setup file either:
 *  - carries `// spec: specs/<name>.plan.md` and `// seed: e2e/seed.spec.ts` headers, and
 *    the referenced plan file exists, or
 *  - is documented in an allowlist below (files that intentionally have no plan).
 *
 * Usage: node scripts/verify-spec-headers.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const e2eDir = path.join(root, 'e2e');

/** Files that intentionally do not follow the plan-header convention. */
const ALLOWLIST = new Set([
  'e2e/auth.setup.ts',
  'e2e/seed.spec.ts',
  // Standalone smoke specs written before the plan-header convention.
  'e2e/autocomplete/autocomplete.spec.ts',
  'e2e/checkbox/checkbox.spec.ts',
  'e2e/authenticated/secure-area.spec.ts',
  'e2e/permissions/permissions.spec.ts',
]);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = walk(e2eDir)
  .filter((file) => file.endsWith('.spec.ts') || file.endsWith('.setup.ts'))
  .sort();

const errors = [];

for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (ALLOWLIST.has(rel)) continue;

  const head = readFileSync(file, 'utf8').split('\n').slice(0, 5);
  const specLine = head.find((line) => line.startsWith('// spec: '));
  const seedLine = head.find((line) => line.startsWith('// seed: '));

  if (!specLine) {
    errors.push(`${rel}: missing '// spec: specs/<name>.plan.md' header`);
    continue;
  }
  if (!seedLine) {
    errors.push(`${rel}: missing '// seed: e2e/seed.spec.ts' header`);
  }

  const planPath = specLine.slice('// spec: '.length).trim();
  if (!existsSync(path.join(root, planPath))) {
    errors.push(`${rel}: references missing plan '${planPath}'`);
  }
}

if (errors.length) {
  console.error(`Spec header check failed for ${errors.length} file(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`Spec header check passed for ${files.length} files.`);
