/** "سجاد" in square Kufic on a 46 by 18 grid. Each entry is [left, right, top, bottom], inclusive. */
const STROKES = {
  dal: [[0, 9, 10, 12], [7, 9, 4, 9], [2, 6, 4, 6]],
  alif: [[12, 14, 0, 12]],
  jeem: [[18, 26, 4, 6], [24, 26, 7, 9]],
  seen: [[30, 32, 6, 9], [36, 38, 6, 9], [43, 45, 4, 9], [15, 45, 10, 12]],
  dot: [[21, 23, 15, 17]],
};

export const NAME_COLUMNS = 46;
export const NAME_ROWS = 18;
export type Cell = { x: number; y: number; dot: boolean };

export function nameCells(): Cell[] {
  const cells = new Map<string, Cell>();
  for (const [letter, strokes] of Object.entries(STROKES)) {
    for (const [left, right, top, bottom] of strokes) {
      for (let x = left; x <= right; x++) {
        for (let y = top; y <= bottom; y++) cells.set(`${x},${y}`, { x, y, dot: letter === "dot" });
      }
    }
  }
  // Right to left, so the name assembles in the order it is written.
  return [...cells.values()].sort((a, b) => b.x - a.x || a.y - b.y);
}

/** The same letters as outlines in grid units, for the polished one-piece casting. */
export const NAME_OUTLINES: { dot: boolean; points: [number, number][] }[] = [
  { dot: false, points: [[0, 10], [7, 10], [7, 7], [2, 7], [2, 4], [10, 4], [10, 13], [0, 13]] },
  {
    dot: false,
    points: [
      [12, 0], [15, 0], [15, 10], [24, 10], [24, 7], [18, 7], [18, 4], [27, 4], [27, 10], [30, 10], [30, 6],
      [33, 6], [33, 10], [36, 10], [36, 6], [39, 6], [39, 10], [43, 10], [43, 4], [46, 4], [46, 13], [12, 13],
    ],
  },
  { dot: true, points: [[21, 15], [24, 15], [24, 18], [21, 18]] },
];
