import { lines } from './parse.ts';

export interface Point {
  x: number;
  y: number;
}

export interface Cell<T> extends Point {
  value: T;
}

/** y grows downwards, like the puzzle text on screen. */
export const UP: Point = { x: 0, y: -1 };
export const DOWN: Point = { x: 0, y: 1 };
export const LEFT: Point = { x: -1, y: 0 };
export const RIGHT: Point = { x: 1, y: 0 };

/** Orthogonal neighbours, clockwise from north. */
export const DIRS4: Point[] = [UP, RIGHT, DOWN, LEFT];

/** Orthogonal + diagonal neighbours, clockwise from north. */
export const DIRS8: Point[] = [
  UP,
  { x: 1, y: -1 },
  RIGHT,
  { x: 1, y: 1 },
  DOWN,
  { x: -1, y: 1 },
  LEFT,
  { x: -1, y: -1 },
];

/** Map/Set key for a coordinate. */
export function key(x: number, y: number): string {
  return `${x},${y}`;
}

export function unkey(k: string): Point {
  const [x, y] = k.split(',').map(Number);
  return { x, y };
}

export function manhattan(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Rotates a direction 90° clockwise on screen coordinates. */
export function turnRight({ x, y }: Point): Point {
  return { x: -y, y: x };
}

export function turnLeft({ x, y }: Point): Point {
  return { x: y, y: -x };
}

export class Grid<T = string> {
  constructor(readonly cells: T[][]) {}

  /** Character grid from puzzle input. */
  static from(input: string): Grid<string> {
    return new Grid(lines(input).map((row) => row.split('')));
  }

  /** Grid of whatever `fn` returns per character. */
  static map<T>(input: string, fn: (char: string, x: number, y: number) => T): Grid<T> {
    return new Grid(lines(input).map((row, y) => row.split('').map((char, x) => fn(char, x, y))));
  }

  /** Digit grid, e.g. heightmaps. */
  static digits(input: string): Grid<number> {
    return Grid.map(input, Number);
  }

  static filled<T>(width: number, height: number, value: T): Grid<T> {
    return new Grid(Array.from({ length: height }, () => new Array<T>(width).fill(value)));
  }

  get height(): number {
    return this.cells.length;
  }

  get width(): number {
    return this.cells[0]?.length ?? 0;
  }

  inBounds(x: number, y: number): boolean {
    return y >= 0 && y < this.height && x >= 0 && x < (this.cells[y]?.length ?? 0);
  }

  /** `undefined` outside the grid, so bounds checks are optional. */
  at(x: number, y: number): T | undefined {
    return this.cells[y]?.[x];
  }

  set(x: number, y: number, value: T): void {
    if (!this.inBounds(x, y)) throw new RangeError(`Grid.set out of bounds: ${key(x, y)}`);
    this.cells[y][x] = value;
  }

  row(y: number): T[] {
    return this.cells[y] ?? [];
  }

  column(x: number): T[] {
    return this.cells.map((row) => row[x]);
  }

  /** Every cell, row by row. */
  *[Symbol.iterator](): Generator<Cell<T>> {
    for (let y = 0; y < this.cells.length; y++) {
      for (let x = 0; x < this.cells[y].length; x++) yield { x, y, value: this.cells[y][x] };
    }
  }

  /** In-bounds neighbours; diagonals included when `diagonal` is true. */
  neighbors(x: number, y: number, diagonal = false): Cell<T>[] {
    const found: Cell<T>[] = [];
    for (const dir of diagonal ? DIRS8 : DIRS4) {
      const nx = x + dir.x;
      const ny = y + dir.y;
      if (this.inBounds(nx, ny)) found.push({ x: nx, y: ny, value: this.cells[ny][nx] });
    }
    return found;
  }

  find(match: T | ((value: T, x: number, y: number) => boolean)): Cell<T> | undefined {
    for (const cell of this) if (matches(match, cell)) return cell;
    return undefined;
  }

  findAll(match: T | ((value: T, x: number, y: number) => boolean)): Cell<T>[] {
    return [...this].filter((cell) => matches(match, cell));
  }

  count(match: T | ((value: T, x: number, y: number) => boolean)): number {
    let total = 0;
    for (const cell of this) if (matches(match, cell)) total++;
    return total;
  }

  clone(): Grid<T> {
    return new Grid(this.cells.map((row) => [...row]));
  }

  toString(): string {
    return this.cells.map((row) => row.join('')).join('\n');
  }

  /** Prints the grid; handy for eyeballing small examples. */
  print(): void {
    console.log(this.toString());
  }
}

function matches<T>(
  match: T | ((value: T, x: number, y: number) => boolean),
  cell: Cell<T>,
): boolean {
  return typeof match === 'function'
    ? (match as (value: T, x: number, y: number) => boolean)(cell.value, cell.x, cell.y)
    : cell.value === match;
}
