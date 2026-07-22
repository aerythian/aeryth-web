import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = new URL('../src/', import.meta.url);
const TRANSLATABLE_ATTRIBUTES = new Set([
  'alt',
  'aria-label',
  'aria-description',
  'description',
  'label',
  'placeholder',
  'title',
]);
const TRANSLATABLE_PROPERTIES = new Set(['label', 'message', 'placeholder', 'title']);

// Product names, provider names, and deliberately technical input examples are
// not translated. Keep this list narrow so newly introduced prose still fails.
const ALLOWED_LITERALS = new Set([
  'A',
  'Aery',
  'AERY',
  'AERYTH',
  'Anthropic',
  'BYOK',
  'CO2',
  'Google AI',
  'G',
  'OAI',
  'OpenAI',
  'Acme Corp',
  'Acme France',
  'EMP-00000',
  'acme-fr',
  'acme-prod',
  'acme.com',
  'anthropic',
  'contact@acme.com',
  'dev@acme.com',
  'laptop-42',
  'sk-ant-...',
  'sk-or-v1-…',
  'you@example.com',
  'g',
  'ms',
  'URL:',
]);

const findings = [];

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const location = path.join(directory, entry.name);
      if (entry.isDirectory()) return sourceFiles(location);
      return entry.isFile() && location.endsWith('.tsx') ? [location] : [];
    }),
  );
  return files.flat();
}

function normalized(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function isUserFacing(value) {
  const text = normalized(value);
  return text && /\p{L}/u.test(text) && !ALLOWED_LITERALS.has(text);
}

function report(sourceFile, node, value, kind) {
  const text = normalized(value);
  if (!isUserFacing(text)) return;
  const position = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  findings.push(
    `${path.relative(process.cwd(), sourceFile.fileName)}:${position.line + 1}:${position.character + 1} ${kind}: ${JSON.stringify(text)}`,
  );
}

function inspectRenderedExpression(sourceFile, expression) {
  if (ts.isStringLiteralLike(expression)) {
    report(sourceFile, expression, expression.text, 'rendered string');
    return;
  }
  if (ts.isConditionalExpression(expression)) {
    inspectRenderedExpression(sourceFile, expression.whenTrue);
    inspectRenderedExpression(sourceFile, expression.whenFalse);
  }
}

function inspect(sourceFile, node) {
  if (ts.isJsxText(node)) report(sourceFile, node, node.getText(sourceFile), 'JSX text');

  if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer)) {
    const name = node.name.getText(sourceFile);
    if (TRANSLATABLE_ATTRIBUTES.has(name)) {
      report(sourceFile, node.initializer, node.initializer.text, `${name} attribute`);
    }
  }

  if (
    ts.isJsxAttribute(node) &&
    node.initializer &&
    ts.isJsxExpression(node.initializer) &&
    node.initializer.expression &&
    TRANSLATABLE_ATTRIBUTES.has(node.name.getText(sourceFile))
  ) {
    inspectRenderedExpression(sourceFile, node.initializer.expression);
  }

  if (ts.isPropertyAssignment(node)) {
    const name = ts.isIdentifier(node.name) || ts.isStringLiteralLike(node.name) ? node.name.text : '';
    if (TRANSLATABLE_PROPERTIES.has(name)) inspectRenderedExpression(sourceFile, node.initializer);
  }

  if (ts.isJsxExpression(node) && node.expression && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))) {
    inspectRenderedExpression(sourceFile, node.expression);
  }

  ts.forEachChild(node, (child) => inspect(sourceFile, child));
}

// fileURLToPath, not `.pathname`: on Windows the latter yields "/C:/…", which `path.resolve`
// then turns into "C:\C:\…" and the whole check dies before reading a single file.
for (const file of await sourceFiles(fileURLToPath(ROOT))) {
  const source = await readFile(file, 'utf8');
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  inspect(sourceFile, sourceFile);
}

if (findings.length) {
  console.error('User-facing strings must use react-intl:\n');
  console.error(findings.join('\n'));
  process.exitCode = 1;
}
