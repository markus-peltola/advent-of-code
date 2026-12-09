/** Normalizes line endings and strips the trailing newline AoC always sends. */
export function clean(input: string): string {
  return input.replace(/\r\n/g, '\n').replace(/\n+$/, '');
}

/** Lines of the input; interior blank lines are kept unless `skipEmpty`. */
export function lines(input: string, options: { skipEmpty?: boolean } = {}): string[] {
  const rows = clean(input).split('\n');
  return options.skipEmpty ? rows.filter((row) => row.trim() !== '') : rows;
}

/** Paragraphs: chunks separated by a blank line. */
export function blocks(input: string): string[] {
  return clean(input)
    .split(/\n[ \t]*\n/)
    .filter((block) => block.trim() !== '');
}

/** Every integer in the text, sign included (`"a-3 b4"` -> `[-3, 4]`). */
export function nums(input: string): number[] {
  return (input.match(/-?\d+/g) ?? []).map(Number);
}

/** Every unsigned integer; use when `-` is a separator rather than a sign. */
export function uints(input: string): number[] {
  return (input.match(/\d+/g) ?? []).map(Number);
}

/** Every decimal number, sign and fraction included. */
export function floats(input: string): number[] {
  return (input.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
}

/** Whitespace-separated tokens. */
export function words(input: string): string[] {
  return clean(input).split(/\s+/).filter(Boolean);
}

export function chars(input: string): string[] {
  return clean(input).split('');
}

/** Single digits as numbers (`"123"` -> `[1, 2, 3]`). */
export function digits(input: string): number[] {
  return (input.match(/\d/g) ?? []).map(Number);
}

/** Rows of characters. */
export function charGrid(input: string): string[][] {
  return lines(input).map((row) => row.split(''));
}

/** Rows of single digits. */
export function digitGrid(input: string): number[][] {
  return lines(input).map((row) => row.split('').map(Number));
}

/** Integers per line (`"1 2\n3 4"` -> `[[1, 2], [3, 4]]`). */
export function numGrid(input: string): number[][] {
  return lines(input, { skipEmpty: true }).map(nums);
}
