// --- Day 3: Foggy Forest ---
// https://adventofcode.com/2026/day/3
//
// Run:  ./aoc 3          both parts, examples first
//       ./aoc 3 1 -w     part 1 only, rerun on save
//       ./aoc 3 2 -x     part 2 on the real input, no examples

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
      input: `#...#
.....
.....
.....
#...#`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
