import fs from 'node:fs';
import path from 'node:path';
import { DAYS_DIR, dayFile, pad, relative, TEMPLATE_FILE } from './config.ts';
import { AocError, getPuzzle } from './site.ts';
import { dim, green, yellow } from './term.ts';

/** Creates `days/dayNN.ts` from the template, with the puzzle's example embedded. */
export async function createDay(
  year: number,
  day: number,
  options: { force?: boolean } = {},
): Promise<{ file: string; created: boolean; title?: string }> {
  const file = dayFile(day);
  if (fs.existsSync(file) && !options.force) return { file, created: false };

  let title = `Day ${day}`;
  let example = '';
  try {
    const puzzle = await getPuzzle(year, day, { force: options.force });
    title = puzzle.title;
    example = puzzle.example ?? '';
    if (!puzzle.example) console.log(`  ${yellow('⚠')} No example block found in the puzzle text.`);
  } catch (error) {
    if (!(error instanceof AocError)) throw error;
    console.log(`  ${yellow('⚠')} ${error.message.split('\n')[0]}`);
  }

  const source = fs
    .readFileSync(TEMPLATE_FILE, 'utf8')
    .replaceAll('__DAY__', pad(day))
    .replaceAll('__DAYNUM__', String(day))
    .replaceAll('__YEAR__', String(year))
    .replaceAll('__TITLE__', title)
    .replace('__EXAMPLE__', escapeTemplateLiteral(example));

  fs.mkdirSync(DAYS_DIR, { recursive: true });
  fs.writeFileSync(file, source);
  console.log(`  ${green('+')} ${relative(file)} ${dim(`— ${title}`)}`);
  return { file, created: true, title };
}

function escapeTemplateLiteral(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

export function templateExists(): boolean {
  return fs.existsSync(path.join(TEMPLATE_FILE));
}
