/**
 * Compiles and runs every course snippet with the real compiler.
 * This is for course code only. Never pass learner code to it.
 */
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import type { Course, Expectation } from '../src/domain/content/schema.ts';
import {
  acceptedOrders,
  assembleCode,
  sameOrder,
} from '../src/domain/exercises/reorder.ts';
import { sameOutput } from '../src/domain/exercises/normalise.ts';
import { loadCourse } from './content/load.ts';

const run = promisify(execFile);
const limits = { timeout: 20_000, maxBuffer: 1024 * 1024 };

export interface Check {
  where: string;
  code: string;
  expect: Expectation;
  /** The learner is told this is wrong, so it must not work. */
  mustFail?: boolean;
}

/** Lists each snippet, including every accepted way to fill in a blank. */
export function collectChecks(course: Course): Check[] {
  const checks: Check[] = [];
  for (const lesson of course.units.flatMap((unit) => unit.lessons)) {
    for (const step of lesson.steps) {
      const where = `${lesson.id}/${step.id}`;
      if (step.type === 'reorder-code') {
        const accepted = acceptedOrders(step);
        for (const order of permutations(step.blocks.map(({ id }) => id))) {
          checks.push({
            where: `${where} ordered ${order.join(', ')}`,
            code: assembleCode(step, order),
            expect: step.snippet.expect,
            mustFail: !accepted.some((other) => sameOrder(other, order)),
          });
        }
      } else if (step.type === 'fill-code') {
        const blanks = Object.entries(step.blanks);
        for (const [id, blank] of blanks) {
          for (const accepted of blank.accept) {
            const code = blanks.reduce(
              (result, [other, { accept }]) =>
                result.replace(`[[${other}]]`, () =>
                  other === id ? accepted : (accept[0] ?? ''),
                ),
              step.snippet.code,
            );
            checks.push({
              where: `${where} with ${id} = ${accepted}`,
              code,
              expect: step.snippet.expect,
            });
          }
        }
      } else if ('snippet' in step && step.snippet) {
        checks.push({ where, ...step.snippet });
      }
      if (step.type === 'explanation') {
        for (const [mode, variant] of Object.entries(step.variants ?? {})) {
          if (variant?.snippet) {
            checks.push({ where: `${where} (${mode})`, ...variant.snippet });
          }
        }
      }
    }
  }
  return checks;
}

function permutations<T>(items: T[]): T[][] {
  if (items.length < 2) return [items];
  return items.flatMap((item, index) =>
    permutations(items.toSpliced(index, 1)).map((rest) => [item, ...rest]),
  );
}

/** Returns a description of the problem, or undefined when all is well. */
export async function checkRust(
  check: Check,
  directory: string,
  name: string,
): Promise<string | undefined> {
  const problem = await compileAndRun(check, directory, name);
  if (!check.mustFail) return problem;
  return problem ? undefined : 'also works, so list it as an alternative';
}

async function compileAndRun(
  { code, expect }: Check,
  directory: string,
  name: string,
): Promise<string | undefined> {
  const source = join(directory, `${name}.rs`);
  const binary = join(directory, name);
  await writeFile(source, code);

  let failure: string | undefined;
  try {
    await run(
      'rustc',
      ['--edition=2024', '--error-format=json', '-o', binary, source],
      limits,
    );
  } catch (error) {
    const { stderr, message } = error as Error & { stderr?: string };
    if (!stderr) throw error;
    failure = stderr || message;
  }

  if (failure !== undefined) {
    const codes = errorCodes(failure);
    if ('error' in expect && codes.length === 1 && codes[0] === expect.error) {
      return undefined;
    }
    return `failed to compile with ${codes.join(', ') || 'no error code'}`;
  }
  if ('error' in expect) return `compiled, but ${expect.error} was expected`;
  if ('compiles' in expect) return undefined;

  const { stdout } = await run(binary, [], limits);
  return sameOutput(expect.output, stdout)
    ? undefined
    : `printed ${JSON.stringify(stdout)}, expected ${JSON.stringify(expect.output)}`;
}

/** Distinct error codes, with "uncoded" for errors that have none. */
function errorCodes(stderr: string): string[] {
  const codes = stderr
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => JSON.parse(line) as Diagnostic)
    .filter(
      ({ level, message }) =>
        level === 'error' && !message.startsWith('aborting due to'),
    )
    .map(({ code }) => code?.code ?? 'uncoded');
  return [...new Set(codes)];
}

interface Diagnostic {
  level: string;
  message: string;
  code: { code: string } | null;
}

/** Error codes and output can differ between compiler versions. */
async function checkVersion(actual: string) {
  const file = new URL('rust-version.txt', import.meta.url);
  const expected = (await readFile(file, 'utf8')).trim();
  if (actual.split(' ')[1] === expected) return;
  const message = `Expected Rust ${expected}, found ${actual.trim()}`;
  if (process.env.CI) throw new Error(message);
  console.warn(`${message}. Results may differ from GitHub Actions.`);
}

async function main() {
  const courses = await Promise.all(process.argv.slice(2).map(loadCourse));
  const { stdout: version } = await run('rustc', ['--version']);
  await checkVersion(version);
  const checks = courses.flatMap(({ course }) => collectChecks(course));
  if (checks.length === 0) throw new Error('No snippets found to check');
  const directory = await mkdtemp(join(tmpdir(), 'ippo-snippets-'));
  const problems: string[] = [];
  const queue = [...checks.entries()];

  async function work() {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [index, check] = next;
      const problem = await checkRust(check, directory, `snippet${index}`);
      if (problem) problems.push(`${check.where}: ${problem}`);
    }
  }

  try {
    const workers = Math.max(1, Math.floor(availableParallelism() / 2));
    await Promise.all(Array.from({ length: workers }, work));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }

  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`${checks.length} snippets passed with ${version.trim()}`);
  }
}

if (import.meta.main) await main();
