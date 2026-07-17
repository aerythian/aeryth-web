import { readFile, writeFile } from 'node:fs/promises';

const source = JSON.parse(await readFile(new URL('../lang/en.json', import.meta.url), 'utf8'));
const targetUrl = new URL('../lang/fr.json', import.meta.url);
const target = JSON.parse(await readFile(targetUrl, 'utf8'));
const synchronized = Object.fromEntries(
  Object.keys(source)
    .sort()
    .map((id) => {
      const existing = target[id];
      const translation = typeof existing === 'object' ? existing.defaultMessage : existing;
      return [id, { ...source[id], defaultMessage: translation ?? '' }];
    }),
);

await writeFile(targetUrl, `${JSON.stringify(synchronized, null, 2)}\n`);
