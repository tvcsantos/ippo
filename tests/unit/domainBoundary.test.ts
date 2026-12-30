// @vitest-environment node
import { ESLint } from 'eslint';
import { expect, it } from 'vitest';

const eslint = new ESLint();

async function rulesBrokenBy(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result?.messages.map((message) => message.ruleId);
}

it.each([
  ["import 'react';", 'no-restricted-imports'],
  ["import 'react-dom/client';", 'no-restricted-imports'],
  ["import 'idb';", 'no-restricted-imports'],
  ["import '../ui/Button';", 'no-restricted-imports'],
  ["import '../../storage/events';", 'no-restricted-imports'],
  ["localStorage.getItem('xp');", 'no-restricted-globals'],
  ['export const now = Date.now();', 'no-restricted-syntax'],
  ['export const now = new Date();', 'no-restricted-syntax'],
])('rejects %s in src/domain', async (code, rule) => {
  expect(await rulesBrokenBy(code, 'src/domain/example.ts')).toContain(rule);
});

it('allows React outside src/domain', async () => {
  expect(await rulesBrokenBy("import 'react';", 'src/ui/example.ts')).toEqual(
    [],
  );
});
