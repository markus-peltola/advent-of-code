export type Answer = string | number | bigint | undefined;
export type PartFn = (input: string) => Answer | Promise<Answer>;

export interface Example {
  /** Example input exactly as it appears in the puzzle text. */
  input: string;
  /** Expected part 1 answer; omit to just print whatever the part returns. */
  part1?: Answer;
  /** Expected part 2 answer; omit if this example does not apply to part 2. */
  part2?: Answer;
  /** Optional label shown instead of `example N`. */
  name?: string;
}

export interface Solution {
  part1?: PartFn;
  part2?: PartFn;
  examples?: Example[];
}

/** Identity helper that gives day files their types (`input: string` et al). */
export function solution(day: Solution): Solution {
  return day;
}
