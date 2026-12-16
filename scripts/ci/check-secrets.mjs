import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Lightweight secret & forbidden-file scanner for tracked repository files.
 * Complements Gitleaks in CI without requiring external binary installation.
 */

const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split(/\r?\n/)
  .filter(Boolean);

const forbiddenFiles = tracked.filter((file) =>
  /^\.dev\.vars($|\.)/.test(path.basename(file)) && path.basename(file) !== '.dev.vars.example' ||
  /\.(db|sqlite|sqlite3|pem|key|p12|pfx|jar|class)$/i.test(file)
);

const secretPatterns = [
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub PAT', regex: /\b(github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,})\b/ },
  { name: 'Resend API Key', regex: /\bre_[A-Za-z0-9_]{24,}\b/ },
  { name: 'Private Key Header', regex: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
];

const findings = [];
for (const file of forbiddenFiles) {
  findings.push(`Forbidden tracked file: ${file}`);
}

const textExtensions = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.jsonc', '.yml', '.yaml', '.md', '.html', '.css', '.sql', '.txt', '.example']);
for (const file of tracked) {
  if (!textExtensions.has(path.extname(file).toLowerCase()) && !file.endsWith('.dev.vars.example')) continue;
  const content = await readFile(file, 'utf8').catch(() => '');
  for (const { name, regex } of secretPatterns) {
    if (regex.test(content)) {
      findings.push(`Potential ${name} pattern in ${file}`);
    }
  }
}

if (findings.length > 0) {
  console.error('Secret & artifact scan FAILED:\n' + findings.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}

console.log(`Secret & artifact scan PASS (${tracked.length} tracked files checked).`);
