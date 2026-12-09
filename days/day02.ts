// --- Day 2: Fulminating Farmland ---
// https://adventofcode.com/2026/day/2
//
// Run:  ./aoc 2          both parts, examples first
//       ./aoc 2 1 -w     part 1 only, rerun on save
//       ./aoc 2 2 -x     part 2 on the real input, no examples

import { chars, lines, solution, sum } from '../lib/aoc.ts';

export default solution({
  part1(input) {
    const characters = chars(input);
    const map = ['r', 'o', 'y', 'g', 'b', 'v'];
    let travelDistance = 0;

    for (let i = 0; i < characters.length - 1; i++) {
      const currentIndex = map.findIndex((mapChar) => mapChar === characters[i]);
      const targetIndex = map.findIndex((mapChar) => mapChar === characters[i + 1]);
      if (targetIndex > currentIndex) travelDistance = +targetIndex - currentIndex;
      if (targetIndex < currentIndex) 0;
    }

    return 0;
  },

  // part2(input) {
  //   const rows = lines(input);
  //   return sum(rows.map((row) => row.length));
  // },

  examples: [
    {
      input: `obbvb`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      part1: 16
      // part2: 0,
    }
  ]
});
