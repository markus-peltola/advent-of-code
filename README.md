# Advent of Code

TypeScript solutions, one file per day, run straight from source with `tsx`.

## Setup

```bash
npm install
cp .env.example .env     # paste your adventofcode.com session cookie
```

The session cookie: log in at adventofcode.com, DevTools → Application → Cookies → copy `session`.
It lasts about a month. `.env`, `input/` and `puzzles/` are gitignored (puzzle text and inputs are not ours to publish).

## Daily loop

```bash
./aoc            # today: scaffolds days/dayNN.ts, downloads input + puzzle text, runs it
./aoc 7          # day 7, examples first, then the real input
./aoc 7 1 -w     # part 1 only, rerunning on every save
./aoc 7 2 -x     # part 2 on the real input only
```

Everything else:

```bash
./aoc new 7              # create days/day07.ts only
./aoc new 1-9            # catch up: days 1 to 9 (also `1,3,5` or `all`)
./aoc fetch all          # inputs + puzzle text for every unlocked day
./aoc fetch 7 -f         # refetch input + puzzle text (part 2 text unlocks after part 1)
./aoc puzzle 7           # print puzzles/day07.md
./aoc status             # which days exist and have their input
./aoc --help
npm run check            # tsc --noEmit
```

Answers are only printed — submit them yourself on adventofcode.com.

## A day file

`days/dayNN.ts` is generated from `days/_template.ts` with the puzzle's first example already embedded:

```ts
import { lines, nums, solution, sum } from '../lib/aoc.ts';

export default solution({
  part1(input) {
    return sum(lines(input).map((row) => nums(row)[0]));
  },

  part2(input) {
    return lines(input).length;
  },

  examples: [{ input: `1 2\n3 4`, part1: 4 }],
});
```

`input` arrives with CRLF normalized and the trailing newline stripped. Examples run before the real
input; an example runs whenever it declares an expected answer for that part (or declares none at all,
in which case the result is just printed). A failing example makes the run exit non-zero.

## Helpers

`lib/aoc.ts` re-exports everything:

- parsing — `lines`, `blocks`, `nums`, `uints`, `floats`, `words`, `chars`, `digits`, `charGrid`, `digitGrid`, `numGrid`
- grids — `Grid` (`from`, `map`, `digits`, `at`, `set`, `neighbors`, `find`, `findAll`, `count`, iteration), `Point`, `DIRS4`, `DIRS8`, `key`, `unkey`, `manhattan`, `turnRight`, `turnLeft`
- data — `sum`, `product`, `min`, `max`, `minBy`, `maxBy`, `count`, `range`, `chunk`, `windows`, `pairs`, `unique`, `groupBy`, `counter`, `sortedCounts`, `transpose`, `sortNum`
- math — `gcd`, `lcm`, `mod`, `clamp`, `permutations`, `combinations`, `memoize`
- search — `bfs`, `dijkstra`, `pathTo`, `MinHeap`
