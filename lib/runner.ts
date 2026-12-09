import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dayFile, relative } from './config.ts';
import { clean } from './parse.ts';
import type { Answer, Example, Solution } from './solution.ts';
import { AocError, getInput, hasSession } from './site.ts';
import { bold, cyan, dim, duration, green, red, yellow } from './term.ts';

export interface RunOptions {
  year: number;
  day: number;
  parts: (1 | 2)[];
  runExamples: boolean;
  runReal: boolean;
}

export interface RunOutcome {
  exampleFailures: number;
  /** The real input could not be downloaded, so no part ran against it. */
  inputMissing: boolean;
}

export async function loadSolution(day: number): Promise<Solution> {
  const file = dayFile(day);
  if (!fs.existsSync(file)) throw new AocError(`No solution file: ${relative(file)}`);

  // Dynamic import: the module path is the runtime-selected day, and the cache-busting
  // query makes `watch` pick up edits even without a process restart.
  const module = (await import(`${pathToFileURL(file).href}?v=${Date.now()}`)) as { default?: Solution };
  const solution = module.default;
  if (!solution || typeof solution !== 'object') {
    throw new AocError(`${relative(file)} must \`export default solution({ ... })\``);
  }
  return solution;
}

export async function runDay(options: RunOptions): Promise<RunOutcome> {
  const { year, day, parts } = options;
  const solution = await loadSolution(day);
  let exampleFailures = 0;

  console.log(`\n${bold(`Advent of Code ${year}`)} ${dim('·')} ${bold(`Day ${day}`)}\n`);

  if (options.runExamples) {
    const examples = solution.examples ?? [];
    for (const [index, example] of examples.entries()) {
      const label = example.name ?? `example ${examples.length > 1 ? index + 1 : ''}`.trim();
      for (const part of parts) {
        const failed = await runExample(solution, example, part, label);
        if (failed) exampleFailures++;
      }
    }
    if (examples.length && parts.length) console.log('');
  }

  if (options.runReal) {
    const input = await realInput(year, day);
    if (input === undefined) return { exampleFailures, inputMissing: true };
    for (const part of parts) {
      const fn = solution[`part${part}`];
      if (!fn) {
        console.log(`${line('input', `part ${part}`)}${dim('not implemented yet')}`);
        continue;
      }
      const started = performance.now();
      const answer = await fn(input);
      const elapsed = performance.now() - started;
      const shown = answer === undefined ? dim('undefined') : bold(cyan(String(answer)));
      console.log(`${line('input', `part ${part}`)}${shown}  ${dim(duration(elapsed))}`);
    }
    console.log('');
  }

  return { exampleFailures, inputMissing: false };
}

async function runExample(solution: Solution, example: Example, part: 1 | 2, label: string): Promise<boolean> {
  const fn = solution[`part${part}`];
  if (!fn) return false;

  const expected = example[`part${part}`];
  // An example that only states a part 2 answer is not a part 1 example.
  if (expected === undefined && example[`part${part === 1 ? 2 : 1}`] !== undefined) return false;

  const started = performance.now();
  let actual: Answer;
  try {
    actual = await fn(clean(example.input));
  } catch (error) {
    console.log(`${line(label, `part ${part}`)}${red('threw')} ${dim(String(error))}`);
    return true;
  }
  const elapsed = dim(duration(performance.now() - started));

  if (expected === undefined) {
    console.log(`${line(label, `part ${part}`)}${String(actual)}  ${dim('(no expected value)')}  ${elapsed}`);
    return false;
  }
  if (String(actual) === String(expected)) {
    console.log(`${line(label, `part ${part}`)}${green('✔')} ${String(actual)}  ${elapsed}`);
    return false;
  }
  console.log(
    `${line(label, `part ${part}`)}${red('✘')} ${String(actual)}  ${dim(`expected ${String(expected)}`)}  ${elapsed}`,
  );
  return true;
}

function line(label: string, part: string): string {
  return `  ${dim(label.padEnd(11))}${part.padEnd(8)}`;
}

async function realInput(year: number, day: number): Promise<string | undefined> {
  try {
    return clean(await getInput(year, day));
  } catch (error) {
    if (error instanceof AocError) {
      console.log(`  ${yellow('⚠')} ${error.message.split('\n')[0]}`);
      if (!hasSession()) console.log(dim('    Run `./aoc fetch` after adding AOC_SESSION to .env.'));
      console.log('');
      return undefined;
    }
    throw error;
  }
}
