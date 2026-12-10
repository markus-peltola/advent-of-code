// --- Day 3: Foggy Forest ---
// https://adventofcode.com/2026/day/3
//
// Run:  ./aoc 3          both parts, examples first
//       ./aoc 3 1 -w     part 1 only, rerun on save
//       ./aoc 3 2 -x     part 2 on the real input, no examples

import { charGrid, solution, sum } from '../lib/aoc.ts';

function checkSuqare(grid: string[][], pos: { x: number, y: number }, range: number ): boolean {
  if (grid[pos.y][pos.x] !== '#') return false;
  if (grid[pos.y][pos.x + range] !== '#') return false;
  if (grid[pos.y + range][pos.x] !== '#') return false;
  if (grid[pos.y + range][pos.x + range] !== '#') return false;
  return true;
}

export default solution({
  part1(input) {
    const grid = charGrid(input);
    let squareAmount = 0;

    // We don't ever need to check the last column or last row because there cannot be SE facing squares
    for (let y = 0; y < grid.length - 1; y++) {
      for (let x = 0; x < grid[y].length - 1; x++) {
        // If tree is found, check how many squares it can form towards SE
        if (grid[y][x] === '#') {
          for (let a = x + 1; a < grid[y].length; a++) {
            if (grid[y][a] === '#') {
              const squareFound = checkSuqare(grid, { x, y }, a - x)
              if (squareFound) squareAmount++;
            }
          }
       }
      }
    }
    return squareAmount;
  },

  // part2(input) {
  //   const rows = lines(input);
  //   return sum(rows.map((row) => row.length));
  // },

  examples: [
    {
      input: `#.#.#
.....
#.#.#
.....
#.#.#`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      part1: 5,
      // part2: 0,
    },
  ],
});
