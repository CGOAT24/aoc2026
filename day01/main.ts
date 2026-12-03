import { TextLineStream } from "jsr:@std/streams/text-line-stream";

const readFile = async (filepath: string): Promise<Map<string, number>> => {
  using file = await Deno.open(filepath);

  const lines = file.readable
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new TextLineStream());

  const map = new Map();

  for await (const line of lines) {
    map.set(line, (map.get(line) ?? 0) + 1);
  }
  return map;
}

const getSortedKeys = (map: Map<string, number>): number[] =>
  [...map.entries()]
    .toSorted((a, b) => b[1] - a[1])
    .map(x => Number(x[0]));

const multiply = (nums: number[]): number => nums.reduce((x, acc) => x * acc, 1);

const map = await readFile("input.txt");
const sortedKeys = getSortedKeys(map);
const highest3 = sortedKeys.slice(0, 3);
const lowest3 = sortedKeys.slice(map.size - 3, map.size);

console.log("part 1: ", multiply(highest3));
console.log("part 2: ", multiply(lowest3));
