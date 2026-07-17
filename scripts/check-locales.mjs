import { readFile } from 'node:fs/promises';

const en = JSON.parse(await readFile(new URL('../lang/en.json', import.meta.url), 'utf8'));
const fr = JSON.parse(await readFile(new URL('../lang/fr.json', import.meta.url), 'utf8'));
const sourceIds = Object.keys(en).sort();
const targetIds = Object.keys(fr).sort();
const missing = sourceIds.filter((id) => !targetIds.includes(id) || !String(fr[id]?.defaultMessage ?? '').trim());
const stale = targetIds.filter((id) => !sourceIds.includes(id));
const argumentNames = (message) =>
  new Set([...String(message).matchAll(/\{([A-Za-z][\w]*)\s*(?:[,}])/g)].map((match) => match[1]));
const argumentMismatches = sourceIds.filter((id) => {
  const sourceArgs = [...argumentNames(en[id]?.defaultMessage)].sort();
  const targetArgs = [...argumentNames(fr[id]?.defaultMessage)].sort();
  return sourceArgs.join(',') !== targetArgs.join(',');
});

if (missing.length || stale.length || argumentMismatches.length) {
  if (missing.length) console.error(`Missing French messages: ${missing.join(', ')}`);
  if (stale.length) console.error(`Stale French messages: ${stale.join(', ')}`);
  if (argumentMismatches.length) {
    console.error(`French ICU argument mismatches: ${argumentMismatches.join(', ')}`);
  }
  process.exitCode = 1;
}
