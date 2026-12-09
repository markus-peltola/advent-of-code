// --- Day 7: Lava Flows ---
// https://adventofcode.com/2026/day/7
//
// Run:  ./aoc 7          both parts, examples first
//       ./aoc 7 1 -w     part 1 only, rerun on save
//       ./aoc 7 2 -x     part 2 on the real input, no examples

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
      input: `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
