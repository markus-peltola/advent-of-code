// --- Day 4: Perilous Pier ---
// https://adventofcode.com/2026/day/4
//
// Run:  ./aoc 4          both parts, examples first
//       ./aoc 4 1 -w     part 1 only, rerun on save
//       ./aoc 4 2 -x     part 2 on the real input, no examples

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
      input: `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
