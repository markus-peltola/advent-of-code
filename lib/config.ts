import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DAYS_DIR = path.join(ROOT, 'days');
export const INPUT_DIR = path.join(ROOT, 'input');
export const PUZZLE_DIR = path.join(ROOT, 'puzzles');
export const STATE_DIR = path.join(ROOT, '.aoc');
export const CACHE_DIR = path.join(STATE_DIR, 'cache');
export const TEMPLATE_FILE = path.join(DAYS_DIR, '_template.ts');

/** Loads `.env` into process.env without overriding already-set variables. */
export function loadEnv(file = path.join(ROOT, '.env')): void {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    let value = rawValue.trim();
    if (/^(".*"|'.*')$/s.test(value)) value = value.slice(1, -1);
    else value = value.replace(/\s+#.*$/, '').trim();
    process.env[key] = value;
  }
}

export const pad = (day: number): string => String(day).padStart(2, '0');

/** Event year: `AOC_YEAR`, else the year of the ongoing/most recent December. */
export function currentYear(now = new Date()): number {
  const override = process.env.AOC_YEAR;
  if (override) return Number(override);
  return now.getMonth() === 11 ? now.getFullYear() : now.getFullYear() - 1;
}

/** Puzzle day for "no day given": today during the event, else the newest day file. */
export function currentDay(now = new Date()): number | undefined {
  if (now.getMonth() === 11 && now.getDate() <= 25) return now.getDate();
  const days = existingDays();
  return days.at(-1);
}

/** Days of `year` whose puzzle has unlocked: the whole calendar for past events. */
export function unlockedDays(year: number, now = new Date()): number[] {
  const ongoing = now.getMonth() === 11 && year === now.getFullYear();
  const last = ongoing ? Math.min(now.getDate(), 25) : year < now.getFullYear() ? 25 : 0;
  return Array.from({ length: last }, (_, index) => index + 1);
}

export function existingDays(): number[] {
  if (!fs.existsSync(DAYS_DIR)) return [];
  return fs
    .readdirSync(DAYS_DIR)
    .map((name) => /^day(\d{2})\.ts$/.exec(name)?.[1])
    .filter((d): d is string => d !== undefined)
    .map(Number)
    .sort((a, b) => a - b);
}

export const dayFile = (day: number): string => path.join(DAYS_DIR, `day${pad(day)}.ts`);
export const inputFile = (day: number): string => path.join(INPUT_DIR, `day${pad(day)}.txt`);
export const puzzleFile = (day: number): string => path.join(PUZZLE_DIR, `day${pad(day)}.md`);
export const relative = (file: string): string => path.relative(ROOT, file) || file;
