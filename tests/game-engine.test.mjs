import assert from "node:assert/strict";
import test from "node:test";
import {
  addRandomTile,
  collapse,
  emptyBoard,
  move,
  movesAvailable,
} from "../app/game-engine.ts";

test("a line merges each tile only once", () => {
  assert.deepEqual(collapse([2, 2, 2, 2]), {
    line: [4, 4, 0, 0],
    gained: 8,
  });
  assert.deepEqual(collapse([2, 2, 4, 0]), {
    line: [4, 4, 0, 0],
    gained: 4,
  });
});

test("moves work in all four directions and report score", () => {
  const board = [
    [2, 0, 2, 2],
    [0, 0, 0, 0],
    [2, 0, 0, 0],
    [2, 0, 0, 0],
  ];

  const left = move(board, "left");
  assert.deepEqual(left.board[0], [4, 2, 0, 0]);
  assert.equal(left.gained, 4);

  const up = move(board, "up");
  assert.deepEqual(
    up.board.map((row) => row[0]),
    [4, 2, 0, 0],
  );

  assert.deepEqual(move([[2, 0, 0, 0], ...emptyBoard().slice(1)], "right").board[0], [
    0, 0, 0, 2,
  ]);
  assert.deepEqual(
    move([[2, 0, 0, 0], ...emptyBoard().slice(1)], "down").board.map(
      (row) => row[0],
    ),
    [0, 0, 0, 2],
  );
});

test("an unchanged move is detected", () => {
  const board = [[2, 4, 8, 16], ...emptyBoard().slice(1)];
  assert.equal(move(board, "left").changed, false);
});

test("random tile uses the original 90/10 value threshold", () => {
  const board = emptyBoard();
  const values = [0, 0.899, 0, 0.9];
  const random = () => values.shift();

  assert.equal(addRandomTile(board, random)[0][0], 2);
  assert.equal(addRandomTile(board, random)[0][0], 4);
});

test("game over requires a full board with no adjacent matches", () => {
  const over = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(movesAvailable(over), false);

  const mergeAvailable = over.map((row) => [...row]);
  mergeAvailable[3][3] = 4;
  assert.equal(movesAvailable(mergeAvailable), true);
  assert.equal(movesAvailable(emptyBoard()), true);
});
