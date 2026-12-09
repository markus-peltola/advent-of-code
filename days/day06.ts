// --- Day 6: Obscured Airfield ---
// https://adventofcode.com/2026/day/6
//
// Run:  ./aoc 6          both parts, examples first
//       ./aoc 6 1 -w     part 1 only, rerun on save
//       ./aoc 6 2 -x     part 2 on the real input, no examples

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
      input: `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
