export function sum(values: Iterable<number>): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

export function product(values: Iterable<number>): number {
  let total = 1;
  for (const value of values) total *= value;
  return total;
}

export function min(values: Iterable<number>): number {
  return Math.min(...values);
}

export function max(values: Iterable<number>): number {
  return Math.max(...values);
}

export function minBy<T>(values: Iterable<T>, score: (value: T) => number): T | undefined {
  let best: T | undefined;
  let bestScore = Infinity;
  for (const value of values) {
    const current = score(value);
    if (current < bestScore) [best, bestScore] = [value, current];
  }
  return best;
}

export function maxBy<T>(values: Iterable<T>, score: (value: T) => number): T | undefined {
  return minBy(values, (value) => -score(value));
}

export function count<T>(values: Iterable<T>, match: (value: T) => boolean): number {
  let total = 0;
  for (const value of values) if (match(value)) total++;
  return total;
}

/** `range(3)` -> `[0, 1, 2]`, `range(2, 5)` -> `[2, 3, 4]`, step may be negative. */
export function range(start: number, end?: number, step = 1): number[] {
  const [from, to] = end === undefined ? [0, start] : [start, end];
  const values: number[] = [];
  for (let value = from; step > 0 ? value < to : value > to; value += step) values.push(value);
  return values;
}

export function chunk<T>(values: readonly T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < values.length; i += size) chunks.push(values.slice(i, i + size));
  return chunks;
}

/** Sliding windows: `windows([1,2,3], 2)` -> `[[1,2],[2,3]]`. */
export function windows<T>(values: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i + size <= values.length; i++) result.push(values.slice(i, i + size));
  return result;
}

/** Every unordered pair of distinct positions. */
export function pairs<T>(values: readonly T[]): [T, T][] {
  const result: [T, T][] = [];
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) result.push([values[i], values[j]]);
  }
  return result;
}

export function unique<T>(values: Iterable<T>): T[] {
  return [...new Set(values)];
}

export function groupBy<T, K>(values: Iterable<T>, keyOf: (value: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const value of values) {
    const k = keyOf(value);
    const group = groups.get(k);
    if (group) group.push(value);
    else groups.set(k, [value]);
  }
  return groups;
}

/** Occurrence counts, most common first when iterated via `sortedCounts`. */
export function counter<T>(values: Iterable<T>): Map<T, number> {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

/** `[value, count]` pairs, highest count first. */
export function sortedCounts<T>(values: Iterable<T>): [T, number][] {
  return [...counter(values)].sort((a, b) => b[1] - a[1]);
}

export function transpose<T>(rows: readonly T[][]): T[][] {
  const width = Math.max(0, ...rows.map((row) => row.length));
  return Array.from({ length: width }, (_, x) => rows.map((row) => row[x]));
}

export function sortNum(values: readonly number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

export function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

/** Modulo that keeps the sign of the divisor, unlike `%`. */
export function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

export function* permutations<T>(values: readonly T[]): Generator<T[]> {
  if (values.length <= 1) {
    yield [...values];
    return;
  }
  for (let i = 0; i < values.length; i++) {
    const rest = [...values.slice(0, i), ...values.slice(i + 1)];
    for (const tail of permutations(rest)) yield [values[i], ...tail];
  }
}

export function* combinations<T>(values: readonly T[], size: number): Generator<T[]> {
  if (size === 0) {
    yield [];
    return;
  }
  for (let i = 0; i <= values.length - size; i++) {
    for (const tail of combinations(values.slice(i + 1), size - 1)) yield [values[i], ...tail];
  }
}

/** Caches by `keyOf` (default: JSON of the arguments); for memoized recursion. */
export function memoize<A extends unknown[], R>(
  fn: (...args: A) => R,
  keyOf: (...args: A) => string = (...args) => JSON.stringify(args),
): (...args: A) => R {
  const cache = new Map<string, R>();
  return (...args: A): R => {
    const k = keyOf(...args);
    if (cache.has(k)) return cache.get(k) as R;
    const value = fn(...args);
    cache.set(k, value);
    return value;
  };
}

/** Binary min-heap; `compare` works like `Array#sort`'s comparator. */
export class MinHeap<T> {
  private readonly items: T[] = [];

  constructor(private readonly compare: (a: T, b: T) => number) {}

  get size(): number {
    return this.items.length;
  }

  push(item: T): void {
    this.items.push(item);
    let index = this.items.length - 1;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.compare(this.items[index], this.items[parent]) >= 0) break;
      [this.items[index], this.items[parent]] = [this.items[parent], this.items[index]];
      index = parent;
    }
  }

  pop(): T | undefined {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length && last !== undefined) {
      this.items[0] = last;
      let index = 0;
      for (;;) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (left < this.items.length && this.compare(this.items[left], this.items[smallest]) < 0)
          smallest = left;
        if (right < this.items.length && this.compare(this.items[right], this.items[smallest]) < 0)
          smallest = right;
        if (smallest === index) break;
        [this.items[index], this.items[smallest]] = [this.items[smallest], this.items[index]];
        index = smallest;
      }
    }
    return top;
  }
}

export interface SearchOptions<T> {
  /** Nodes reachable in one step. */
  neighbors: (node: T) => Iterable<T>;
  /** Identity of a node; default `String(node)`, so string/number nodes just work. */
  key?: (node: T) => string;
  /** Stops the search as soon as this node is dequeued. */
  goal?: (node: T) => boolean;
}

export interface SearchResult<T> {
  /** Steps (or cost) from the start to every node reached. */
  distances: Map<string, number>;
  /** The node that satisfied `goal`, if any. */
  goal?: T;
  /** Distance to `goal`, if one was found. */
  cost?: number;
  /** Previous node on the best path, by key. */
  cameFrom: Map<string, T>;
}

/** Breadth-first search over unweighted states. */
export function bfs<T>(start: T | T[], options: SearchOptions<T>): SearchResult<T> {
  const keyOf = options.key ?? ((node: T) => String(node));
  const distances = new Map<string, number>();
  const cameFrom = new Map<string, T>();
  const queue: T[] = Array.isArray(start) ? [...start] : [start];
  for (const node of queue) distances.set(keyOf(node), 0);

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    const distance = distances.get(keyOf(node)) as number;
    if (options.goal?.(node)) return { distances, cameFrom, goal: node, cost: distance };
    for (const next of options.neighbors(node)) {
      const nextKey = keyOf(next);
      if (distances.has(nextKey)) continue;
      distances.set(nextKey, distance + 1);
      cameFrom.set(nextKey, node);
      queue.push(next);
    }
  }
  return { distances, cameFrom };
}

export interface WeightedSearchOptions<T> extends Omit<SearchOptions<T>, 'neighbors'> {
  /** `[node, stepCost]` pairs. */
  neighbors: (node: T) => Iterable<[T, number]>;
}

/** Dijkstra over non-negative step costs. */
export function dijkstra<T>(start: T | T[], options: WeightedSearchOptions<T>): SearchResult<T> {
  const keyOf = options.key ?? ((node: T) => String(node));
  const distances = new Map<string, number>();
  const cameFrom = new Map<string, T>();
  const settled = new Set<string>();
  const queue = new MinHeap<[T, number]>((a, b) => a[1] - b[1]);

  for (const node of Array.isArray(start) ? start : [start]) {
    distances.set(keyOf(node), 0);
    queue.push([node, 0]);
  }

  while (queue.size) {
    const [node, cost] = queue.pop() as [T, number];
    const nodeKey = keyOf(node);
    if (settled.has(nodeKey)) continue;
    settled.add(nodeKey);
    if (options.goal?.(node)) return { distances, cameFrom, goal: node, cost };
    for (const [next, stepCost] of options.neighbors(node)) {
      const nextKey = keyOf(next);
      const nextCost = cost + stepCost;
      if (nextCost >= (distances.get(nextKey) ?? Infinity)) continue;
      distances.set(nextKey, nextCost);
      cameFrom.set(nextKey, node);
      queue.push([next, nextCost]);
    }
  }
  return { distances, cameFrom };
}

/** Walks `cameFrom` back from a node to the start, start first. */
export function pathTo<T>(result: SearchResult<T>, node: T, key: (node: T) => string = String): T[] {
  const path: T[] = [node];
  for (let current = result.cameFrom.get(key(node)); current; current = result.cameFrom.get(key(current))) {
    path.push(current);
  }
  return path.reverse();
}
