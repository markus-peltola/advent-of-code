import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { CACHE_DIR, inputFile, pad, puzzleFile, ROOT } from './config.ts';

const BASE = 'https://adventofcode.com';

/** Expected failure (missing session, puzzle locked, …): reported without a stack. */
export class AocError extends Error {}

export function hasSession(): boolean {
  return Boolean(process.env.AOC_SESSION?.trim());
}

function session(): string {
  const raw = process.env.AOC_SESSION?.trim();
  if (!raw) {
    throw new AocError(
      [
        'No AoC session cookie found.',
        '  1. Log in at https://adventofcode.com',
        "  2. DevTools -> Application -> Cookies -> copy the value of the 'session' cookie",
        '  3. Put it in .env:  AOC_SESSION=53616c7465645f5f...',
        '     (.env is gitignored; the cookie is valid for about a month)',
      ].join('\n'),
    );
  }
  return raw.replace(/^session=/, '');
}

let userAgent: string | undefined;
function agent(): string {
  if (userAgent) return userAgent;
  let repo = '';
  try {
    repo = execFileSync('git', ['config', '--get', 'remote.origin.url'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    repo = '';
  }
  userAgent = process.env.AOC_USER_AGENT ?? `${repo || 'local aoc runner'} (node ${process.version})`;
  return userAgent;
}

async function request(url: string, init: RequestInit & { auth?: 'required' | 'optional' } = {}): Promise<string> {
  const { auth = 'required', ...rest } = init;
  const headers: Record<string, string> = {
    'user-agent': agent(),
    ...((rest.headers as Record<string, string>) ?? {}),
  };
  if (auth === 'required' || hasSession()) headers.cookie = `session=${session()}`;

  const response = await fetch(url, { ...rest, headers });
  const body = await response.text();

  if (response.status === 404) throw new AocError(`Not available yet (404): ${url}`);
  if (response.status === 400 || /log\s?in/i.test(body.slice(0, 200))) {
    throw new AocError(`AoC rejected the session cookie (it expires after ~30 days): ${url}`);
  }
  if (!response.ok) {
    throw new AocError(`AoC responded ${response.status} ${response.statusText} for ${url}`);
  }
  return body;
}

/** Puzzle input, downloaded once and then served from `input/dayNN.txt`. */
export async function getInput(year: number, day: number, options: { force?: boolean } = {}): Promise<string> {
  const file = inputFile(day);
  if (!options.force && fs.existsSync(file)) return fs.readFileSync(file, 'utf8');

  const body = await request(`${BASE}/${year}/day/${day}/input`, { auth: 'required' });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
  return body;
}

/** Puzzle page HTML, cached in `.aoc/cache` (refetch with `force` once part 2 unlocks). */
export async function getPuzzleHtml(year: number, day: number, options: { force?: boolean } = {}): Promise<string> {
  const file = path.join(CACHE_DIR, `${year}-day${pad(day)}.html`);
  if (!options.force && fs.existsSync(file)) return fs.readFileSync(file, 'utf8');

  const body = await request(`${BASE}/${year}/day/${day}`, { auth: 'optional' });
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(file, body);
  return body;
}

/** Downloads the puzzle, writes `puzzles/dayNN.md`, returns title + first example. */
export async function getPuzzle(
  year: number,
  day: number,
  options: { force?: boolean } = {},
): Promise<{ title: string; example?: string; markdown: string }> {
  const html = await getPuzzleHtml(year, day, options);
  const markdown = toMarkdown(html, year);
  const file = puzzleFile(day);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, markdown);
  return { title: puzzleTitle(html, day), example: firstExample(html), markdown };
}

export function puzzleTitle(html: string, day: number): string {
  const heading = /<h2[^>]*>\s*---\s*Day\s+\d+:\s*(.*?)\s*---\s*<\/h2>/.exec(html);
  return heading ? decode(stripTags(heading[1])) : `Day ${day}`;
}

/** Every `<pre><code>` block of the puzzle; the first one is usually the example. */
export function examples(html: string): string[] {
  return [...html.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)].map((match) =>
    decode(stripTags(match[1])).replace(/\n+$/, ''),
  );
}

export function firstExample(html: string): string | undefined {
  return examples(html)[0];
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&hellip;': '…',
  '&mdash;': '—',
  '&ndash;': '–',
};

function decode(text: string): string {
  return text
    .replace(/&[a-z]+;|&#\d+;/gi, (entity) =>
      entity.startsWith('&#') ? String.fromCharCode(Number(entity.slice(2, -1))) : (ENTITIES[entity] ?? entity),
    )
    .replace(/\u00a0/g, ' ');
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '');
}

/** Renders the puzzle article(s) as readable markdown. */
export function toMarkdown(html: string, year: number): string {
  const articles = [...html.matchAll(/<article[^>]*class="day-desc"[^>]*>([\s\S]*?)<\/article>/g)].map(
    (match) => match[1],
  );
  const codeBlocks: string[] = [];

  let text = articles.join('\n') || html;
  text = text.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (_, code: string) => {
    codeBlocks.push(decode(stripTags(code)).replace(/\n+$/, ''));
    return `\n\u0000CODE${codeBlocks.length - 1}\u0000\n`;
  });
  text = text
    .replace(/<h2[^>]*>\s*-*\s*(.*?)\s*-*\s*<\/h2>/g, (_, title: string) => `\n\n## ${title}\n\n`)
    .replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href: string, label: string) => {
      const url = href.startsWith('http') ? href : `${BASE}${href.startsWith('/') ? '' : `/${year}/`}${href}`;
      return `[${label}](${url})`;
    })
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
    .replace(/<em[^>]*class="star"[^>]*>([\s\S]*?)<\/em>/g, '**$1**')
    .replace(/<(em|b|strong)>([\s\S]*?)<\/\1>/g, '**$2**')
    .replace(/<li>/g, '- ')
    .replace(/<\/li>/g, '\n')
    .replace(/<\/(p|ul|ol|div|h\d)>/g, '\n\n')
    .replace(/<br\s*\/?>/g, '\n');

  text = decode(stripTags(text))
    .replace(/\u0000CODE(\d+)\u0000/g, (_, index: string) => `\n\`\`\`\n${codeBlocks[Number(index)]}\n\`\`\`\n`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return `${text}\n`;
}
