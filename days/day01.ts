// --- Day 1: Dusty Shed ---
// https://adventofcode.com/2026/day/1
//
// Run:  ./aoc 1          both parts, examples first
//       ./aoc 1 1 -w     part 1 only, rerun on save
//       ./aoc 1 2 -x     part 2 on the real input, no examples

import { lines, solution, sum } from '../lib/aoc.ts';

export default solution({
  part1(input) {
    const rows = lines(input).map((row) => parseInt(row));
    const counts: { id: number; count: number }[] = [];
    for (const id of rows) {
      const existingId = counts.find((count) => count.id === id);
      if (existingId) {
        existingId.count++;
        continue;
      }
      counts.push({ id, count: 1 });
    }

    counts.sort((a, b) => b.count - a.count);

    const answer = counts[0].id * counts[1].id * counts[2].id;

    return answer;
  },

  part2(input) {
    const rows = lines(input).map((row) => parseInt(row));

    const counts: { id: number; count: number }[] = [];
    for (const id of rows) {
      const existingId = counts.find((count) => count.id === id);
      if (existingId) {
        existingId.count++;
        continue;
      }
      counts.push({ id, count: 1 });
    }

    counts.sort((a, b) => a.count - b.count);

    const answer = counts[0].id * counts[1].id * counts[2].id;

    return answer;
  },

  examples: [
    {
      input: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      part1: 186276,
      part2: 193050
    }
  ]
});
