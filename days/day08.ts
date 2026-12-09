// --- Day 8: Word Pass ---
// https://adventofcode.com/2026/day/8
//
// Run:  ./aoc 8          both parts, examples first
//       ./aoc 8 1 -w     part 1 only, rerun on save
//       ./aoc 8 2 -x     part 2 on the real input, no examples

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
      input: `Seed: abcde
Password start: 60
Password length: 8`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
