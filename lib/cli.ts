import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  currentDay,
  currentYear,
  dayFile,
  existingDays,
  inputFile,
  loadEnv,
  puzzleFile,
  relative,
  ROOT,
  unlockedDays,
} from './config.ts';
import { runDay } from './runner.ts';
import { createDay } from './scaffold.ts';
import { AocError, getInput, getPuzzle } from './site.ts';
import { bold, dim, green, red, yellow } from './term.ts';

loadEnv();

interface Options {
  year: number;
  days: number[];
  parts: (1 | 2)[];
  examplesOnly: boolean;
  skipExamples: boolean;
  watch: boolean;
  force: boolean;
}

type Command = 'run' | 'new' | 'fetch' | 'puzzle' | 'status' | 'help';

const COMMANDS: Command[] = ['new', 'fetch', 'puzzle', 'status', 'help'];

const HELP = `
${bold('Advent of Code runner')}

  ./aoc                   run today's puzzle (scaffolds + downloads if needed)
  ./aoc 7                 run day 7, examples first
  ./aoc 7 2               run only part 2
  ./aoc 7 -e              examples only          (--example)
  ./aoc 7 -x              skip examples          (--no-example)
  ./aoc 7 -w              rerun on every save    (--watch)

  ./aoc new 7             create days/day07.ts from the template
  ./aoc new 1-9           catch up: scaffold days 1 to 9
  ./aoc new all           every day unlocked so far
  ./aoc fetch 7           download input + puzzle text (refresh with -f)
  ./aoc fetch all         download everything that is missing
  ./aoc puzzle 7          print the puzzle text
  ./aoc status            which days exist and have their input

  -y, --year <year>       event year (default: ${currentYear()})
  -f, --force             refetch puzzle/input, overwrite existing day file

Answers are printed only — submit them yourself on adventofcode.com.
`;

async function main(argv: string[]): Promise<number> {
  const [command, options] = parseArgs(argv);

  if (options.watch) return watch(argv);

  switch (command) {
    case 'help':
      console.log(HELP);
      return 0;
    case 'status':
      return status(options.year);
    case 'new':
      return newDay(options);
    case 'fetch':
      return fetchDay(options);
    case 'puzzle':
      return showPuzzle(options);
    default:
      return run(options);
  }
}

function parseArgs(argv: string[]): [Command, Options] {
  const options: Options = {
    year: currentYear(),
    days: [],
    parts: [],
    examplesOnly: false,
    skipExamples: false,
    watch: false,
    force: false,
  };
  let command: Command = 'run';
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '-h':
      case '--help':
        command = 'help';
        continue;
      case '-e':
      case '--example':
      case '--examples':
        options.examplesOnly = true;
        continue;
      case '-x':
      case '--no-example':
      case '--no-examples':
        options.skipExamples = true;
        continue;
      case '-w':
      case '--watch':
        options.watch = true;
        continue;
      case '-f':
      case '--force':
        options.force = true;
        continue;
      case '-y':
      case '--year':
        options.year = Number(argv[++i]);
        continue;
      default:
        break;
    }
    if ((COMMANDS as string[]).includes(arg)) {
      command = arg as Command;
      continue;
    }
    positional.push(arg);
  }

  const [first, second] = positional;
  if (first !== undefined) options.days = parseDays(first, options.year);
  if (second === '1' || second === '2') options.parts = [Number(second) as 1 | 2];
  if (!options.parts.length) options.parts = [1, 2];

  return [command, options];
}

/** `7`, `1-9`, `1,3,5`, `all` (every day unlocked so far). */
function parseDays(spec: string, year: number): number[] {
  if (spec === 'all') {
    const unlocked = unlockedDays(year);
    if (!unlocked.length) throw new AocError(`No day of ${year} has unlocked yet.`);
    return unlocked;
  }

  const days = new Set<number>();
  for (const part of spec.split(',')) {
    const range = /^(\d+)-(\d+)$/.exec(part);
    const [from, to] = range ? [Number(range[1]), Number(range[2])] : [Number(part), Number(part)];
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > 25 || from > to) {
      throw new AocError(`Not a puzzle day: ${part}  (use 1-25, 1-9, 1,3,5 or all)`);
    }
    for (let day = from; day <= to; day++) days.add(day);
  }
  return [...days].sort((a, b) => a - b);
}

function resolveDay(options: Options): number {
  if (options.days.length > 1) throw new AocError('That command takes a single day.');
  const day = options.days[0] ?? currentDay();
  if (day === undefined) {
    throw new AocError('No day given and the event is not running — try `./aoc 1`.');
  }
  return day;
}

function resolveDays(options: Options): number[] {
  return options.days.length ? options.days : [resolveDay(options)];
}

async function run(options: Options): Promise<number> {
  const day = resolveDay(options);
  if (!fs.existsSync(dayFile(day))) await createDay(options.year, day);

  const { exampleFailures, inputMissing } = await runDay({
    year: options.year,
    day,
    parts: options.parts,
    runExamples: !options.skipExamples,
    runReal: !options.examplesOnly,
  });

  return exampleFailures || inputMissing ? 1 : 0;
}

async function newDay(options: Options): Promise<number> {
  for (const [index, day] of resolveDays(options).entries()) {
    // AoC asks for restraint; space out multi-day downloads.
    if (index) await sleep(1000);
    const { created, file } = await createDay(options.year, day, { force: options.force });
    if (!created) console.log(`  ${dim(`${relative(file)} already exists — use -f to overwrite`)}`);
    await downloadInput(options.year, day, options.force);
  }
  return 0;
}

async function fetchDay(options: Options): Promise<number> {
  for (const [index, day] of resolveDays(options).entries()) {
    if (index) await sleep(1000);
    const puzzle = await getPuzzle(options.year, day, { force: options.force });
    console.log(`  ${green('✔')} ${relative(puzzleFile(day))} ${dim(`— ${puzzle.title}`)}`);
    await downloadInput(options.year, day, options.force);
  }
  return 0;
}

async function downloadInput(year: number, day: number, force: boolean): Promise<void> {
  try {
    const existed = fs.existsSync(inputFile(day)) && !force;
    const input = await getInput(year, day, { force });
    const label = existed ? 'cached' : 'downloaded';
    console.log(`  ${green('✔')} ${relative(inputFile(day))} ${dim(`(${label}, ${input.length} bytes)`)}`);
  } catch (error) {
    if (!(error instanceof AocError)) throw error;
    const [summary, ...details] = error.message.split('\n');
    console.log(`  ${yellow('⚠')} ${summary}`);
    for (const detail of details) console.log(`    ${detail}`);
  }
}

async function showPuzzle(options: Options): Promise<number> {
  const day = resolveDay(options);
  const file = puzzleFile(day);
  if (!fs.existsSync(file) || options.force) await getPuzzle(options.year, day, { force: options.force });
  console.log(fs.readFileSync(file, 'utf8'));
  return 0;
}

function status(year: number): number {
  const days = existingDays();
  console.log(`\n${bold(`Advent of Code ${year}`)}\n`);
  if (!days.length) console.log(`  ${dim('no day files yet — `./aoc 1` creates one')}`);
  for (const day of days) {
    const input = fs.existsSync(inputFile(day)) ? dim('input'.padEnd(10)) : yellow('no input'.padEnd(10));
    const puzzle = fs.existsSync(puzzleFile(day)) ? dim('puzzle') : yellow('no puzzle');
    console.log(`  day ${String(day).padStart(2)}  ${input}  ${puzzle}`);
  }
  console.log('');
  return 0;
}

/** Re-runs the same command under `tsx watch`, which restarts on file changes. */
function watch(argv: string[]): number {
  const args = argv.filter((arg) => arg !== '-w' && arg !== '--watch');
  const tsx = path.join(ROOT, 'node_modules', '.bin', 'tsx');
  const result = spawnSync(tsx, ['watch', '--clear-screen=false', path.join(ROOT, 'lib', 'cli.ts'), ...args], {
    stdio: 'inherit',
    cwd: ROOT,
  });
  return result.status ?? 1;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  if (error instanceof AocError) {
    console.error(`\n${red('✘')} ${error.message}\n`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
