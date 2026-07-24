export type Board = number[][];
export type Direction = "up" | "right" | "down" | "left";

export const SIZE = 4;

export const emptyBoard = (): Board =>
  Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));

const cloneBoard = (board: Board): Board => board.map((row) => [...row]);

export function addRandomTile(
  board: Board,
  random: () => number = Math.random,
): Board {
  const open: Array<[number, number]> = [];
  board.forEach((row, y) =>
    row.forEach((value, x) => {
      if (value === 0) open.push([x, y]);
    }),
  );

  if (!open.length) return board;
  const [x, y] = open[Math.floor(random() * open.length)];
  const next = cloneBoard(board);
  next[y][x] = random() < 0.9 ? 2 : 4;
  return next;
}

export function freshBoard(): Board {
  return addRandomTile(addRandomTile(emptyBoard()));
}

export function collapse(
  line: number[],
): { line: number[]; gained: number } {
  const values = line.filter(Boolean);
  const result: number[] = [];
  let gained = 0;

  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === values[i + 1]) {
      const merged = values[i] * 2;
      result.push(merged);
      gained += merged;
      i += 1;
    } else {
      result.push(values[i]);
    }
  }

  while (result.length < SIZE) result.push(0);
  return { line: result, gained };
}

export function move(
  board: Board,
  direction: Direction,
): { board: Board; gained: number; changed: boolean } {
  const next = emptyBoard();
  let gained = 0;

  for (let index = 0; index < SIZE; index += 1) {
    let line =
      direction === "left" || direction === "right"
        ? [...board[index]]
        : board.map((row) => row[index]);

    if (direction === "right" || direction === "down") line.reverse();
    const collapsed = collapse(line);
    if (direction === "right" || direction === "down") {
      collapsed.line.reverse();
    }
    gained += collapsed.gained;

    collapsed.line.forEach((value, position) => {
      if (direction === "left" || direction === "right") {
        next[index][position] = value;
      } else {
        next[position][index] = value;
      }
    });
  }

  const changed = board.some((row, y) =>
    row.some((value, x) => value !== next[y][x]),
  );
  return { board: next, gained, changed };
}

export function movesAvailable(board: Board): boolean {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (board[y][x] === 0) return true;
      if (x < SIZE - 1 && board[y][x] === board[y][x + 1]) return true;
      if (y < SIZE - 1 && board[y][x] === board[y + 1][x]) return true;
    }
  }
  return false;
}

export function validSavedBoard(value: unknown): value is Board {
  return (
    Array.isArray(value) &&
    value.length === SIZE &&
    value.every(
      (row) =>
        Array.isArray(row) &&
        row.length === SIZE &&
        row.every((cell) => Number.isInteger(cell) && cell >= 0),
    )
  );
}
