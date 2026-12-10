// --- Day 2: Fulminating Farmland ---
// https://adventofcode.com/2026/day/2
//
// Run:  ./aoc 2          both parts, examples first
//       ./aoc 2 1 -w     part 1 only, rerun on save
//       ./aoc 2 2 -x     part 2 on the real input, no examples

import { chars, solution } from '../lib/aoc.ts';


export default solution({
  part1(input) {
    const characters = chars(input);
    const map = ['r', 'o', 'y', 'g', 'b', 'v'];
    let totalTravelDistance = 0;

    for (let i = 0; i < characters.length; i++) {
      const currentIndex = i === 0 ? i : map.findIndex((mapChar) => mapChar === characters[i-1]);
      const targetIndex = map.findIndex((mapChar) => mapChar === characters[i]);
      let travelDistance: number;
      if (targetIndex > currentIndex) travelDistance = targetIndex - currentIndex;
        else travelDistance = targetIndex + 6 - currentIndex;
      totalTravelDistance += travelDistance
    }

    return totalTravelDistance;
  },

  part2(input) {
    function convertCharToNum(char: string): number {
      if (char === 'r') return 0;
      if (char === 'v') return 1;
      if (char === 'b') return 2;
      if (char === 'g') return 3;
      if (char === 'y') return 4;
      if (char === 'o') return 5;
        else return NaN
    }
    const characters = chars(input);
    const map = ['r', 'o', 'y', 'g', 'b', 'v'];
    let totalTravelDistance = 0;

    characters.sort((a, b) => {
      return convertCharToNum(a) - convertCharToNum(b)
    })

    for (let i = 0; i < characters.length; i++) {
      const currentIndex = i === 0 ? i : map.findIndex((mapChar) => mapChar === characters[i-1]);
      const targetIndex = map.findIndex((mapChar) => mapChar === characters[i]);
      let travelDistance: number;
      if (targetIndex > currentIndex) travelDistance = targetIndex - currentIndex;
        else travelDistance = targetIndex + 6 - currentIndex;
      totalTravelDistance += travelDistance
    }

    return totalTravelDistance;
  },

  examples: [
    {
      input: `roygbvroygbvroygbv`,
      // Fill in the answers from the puzzle text to get ✔/✘ checks:
      // part1: 16
      part2: 103
    }
  ]
});
