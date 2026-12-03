import { TextLineStream } from "jsr:@std/streams/text-line-stream";

type Point = readonly [x: number, y: number];

interface AxisSquare {
  x: number;    // bottom-left corner x
  y: number;    // bottom-left corner y
  size: number; // side length
}

interface Square {
  corners: [Point, Point, Point, Point];
}

const readFile = async (filepath: string): Promise<Position[]> => {
  using file = await Deno.open(filepath);

  const lines = file.readable
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new TextLineStream());

  let arr: Position[] = [];
  let j = 0;
  for await (const line of lines) {
    for (let i = 0; i < line.length; ++i) {
      if (line[i] === "#") {
        arr.push([i, j]);
      }
    }
    ++j;
  }
  return arr;
}

const key = (x: number, y: number): string => `${x},${y}`;

const getAxisAlignedSquares = (positions: readonly Positions[]): AxisSquare[] => {
  const set = new Set<string>();
  const cols = new Map<number, number[]>();

  for (const [x, y] of positions) {
    const k = key(x, y);
    if (set.has(k)) continue; // dedupe
    set.add(k);
    const col = cols.get(x);
    if (col) col.push(y);
    else cols.set(x, [y]);
  }
  const squares: AxisSquare[] = [];

  for (const [x, ys] of cols) {
    ys.sort((a, b) => a - b);
    for (let i = 0; i < ys.length; i++) {
      for (let j = i + 1; j < ys.length; j++) {
        const d = ys[j] - ys[i];
        if (set.has(key(x + d, ys[i])) && set.has(key(x + d, ys[j]))) {
          squares.push({ x, y: ys[i], size: d });
        }
      }
    }
  }

  return squares;
}

const getSquares = (positions: readonly Position[]): Square[] => {
  const lessThan = (a: Point, b: Point): boolean => {
    return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  };
  const seen = new Set<string>();
  const pts: Point[] = [];
  for (const [x, y] of positions) {
    const k = key(x, y);
    if (!seen.has(k)) {
      seen.add(k);
      pts.push([x, y]);
    }
  }

  const squares: Square[] = [];
  for (const p1 of pts) {
      for (const p2 of pts) {
        if (p1 === p2) continue;

        const dx = p2[0] - p1[0];
        const dy = p2[1] - p1[1];

        const p3: Point = [p2[0] - dy, p2[1] + dx];
        const p4: Point = [p1[0] - dy, p1[1] + dx];

        if (!seen.has(key(p3[0], p3[1])) || !seen.has(key(p4[0], p4[1]))) continue;

        if (lessThan(p2, p1) || lessThan(p3, p1) || lessThan(p4, p1)) continue;

        squares.push({ corners: [p1, p2, p3, p4] });
      }
    }

    return squares;
}

const trees = await readFile("./input.txt");
const axisAlignedSquares = getAxisAlignedSquares(trees);
const squares = getSquares(trees);

console.log("part 1: ", axisAlignedSquares.length);
console.log("part 2: ", squares.length);
