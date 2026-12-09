// --- Day __DAYNUM__: __TITLE__ ---
// https://adventofcode.com/__YEAR__/day/__DAYNUM__
//
// Run:  ./aoc __DAYNUM__          both parts, examples first
//       ./aoc __DAYNUM__ 1 -w     part 1 only, rerun on save
//       ./aoc __DAYNUM__ 2 -x     part 2 on the real input, no examples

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
      input: `__EXAMPLE__`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 0,
      // part2: 0,
    },
  ],
});
