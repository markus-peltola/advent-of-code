// --- Day 9: Peaceful Parlor ---
// https://adventofcode.com/2026/day/9
//
// Run:  ./aoc 9          both parts, examples first
//       ./aoc 9 1 -w     part 1 only, rerun on save
//       ./aoc 9 2 -x     part 2 on the real input, no examples

import { lines, solution, sum } from '../lib/aoc.ts';

export default solution({
  part1(input) {
    const rows = lines(input);
    return rows.length;
  },

  // part2(input) {
  //   const rows = lines(input);
  //   return sum(rows.map((row) => row.length));
  // },

  examples: [
    {
      input: `...#..
......
F...F.
L..7..
......
...#..`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
