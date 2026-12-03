const readFile = async (filepath: string): Promise<string[]> => {
  const text = await Deno.readTextFile(filepath);
  return text
    .split("")
    .filter((x: string) => "roygbv"
      .split("")
      .find(y => y === x)
    );
};

const traverseWaypoints = (pgrm: string[]): number => {
  const waypoints = "roygbv";
  let distance = 0;
  let currentPos = 0;
  for (const color of pgrm) {
    do {
      currentPos = (currentPos + 1) % 6;
      ++distance;
    } while (waypoints[currentPos] !== color);
  }
  return distance;
};

const sortProgram = (pgrm: string[]): string[] => {
  const order = ["r", "v", "b", "g", "y", "o"];
  const rank = new Map(order.map((v, i) => [v, i]));
  return pgrm.toSorted((a, b) => {
    const ra = rank.get(a) ?? Infinity;
    const rb = rank.get(b) ?? Infinity;
    if (ra === rb) return 0;
    return ra < rb ? -1 : 1;
  });
};

const program = await readFile("./input.txt");
const distance = traverseWaypoints(program);
const sortedDistance = traverseWaypoints(sortProgram(program));

console.log("part 1: ", distance);
console.log("part 2: ", sortedDistance);
