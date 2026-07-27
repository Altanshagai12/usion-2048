"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  addRandomTile,
  emptyBoard,
  freshBoard,
  move,
  movesAvailable,
  validSavedBoard,
  type Board,
  type Direction,
} from "./game-engine";

const STORAGE_KEY = "usion-2048-state";
const BEST_KEY = "usion-2048-best";

function tileClass(value: number): string {
  if (value === 0) return "cell empty";
  if (value > 2048) return "cell v-super";
  return `cell v${value}`;
}

export function Game2048() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [ready, setReady] = useState(false);
  const [won, setWon] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);
  const [over, setOver] = useState(false);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      const storedBest = Number(localStorage.getItem(BEST_KEY)) || 0;
      setBest(storedBest);

      if (stored && validSavedBoard(stored.board)) {
        setBoard(stored.board);
        setScore(Number(stored.score) || 0);
        setWon(Boolean(stored.won));
        setKeepPlaying(Boolean(stored.keepPlaying));
        setOver(!movesAvailable(stored.board));
      } else {
        setBoard(freshBoard());
      }
    } catch {
      setBoard(freshBoard());
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ board, score, won, keepPlaying }),
      );
      localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // The game remains playable when storage is unavailable.
    }
  }, [best, board, keepPlaying, ready, score, won]);

  const restart = useCallback(() => {
    setBoard(freshBoard());
    setScore(0);
    setWon(false);
    setKeepPlaying(false);
    setOver(false);
  }, []);

  const handleMove = useCallback(
    (direction: Direction) => {
      if (!ready || over || (won && !keepPlaying)) return;
      const result = move(board, direction);
      if (!result.changed) return;

      const nextBoard = addRandomTile(result.board);
      const nextScore = score + result.gained;
      const reached2048 =
        won || nextBoard.some((row) => row.some((value) => value === 2048));

      setBoard(nextBoard);
      setScore(nextScore);
      setBest((current) => Math.max(current, nextScore));
      setWon(reached2048);
      setOver(!movesAvailable(nextBoard));
    },
    [board, keepPlaying, over, ready, score, won],
  );

  useEffect(() => {
    const directions: Record<string, Direction> = {
      ArrowUp: "up",
      ArrowRight: "right",
      ArrowDown: "down",
      ArrowLeft: "left",
      w: "up",
      d: "right",
      s: "down",
      a: "left",
      W: "up",
      D: "right",
      S: "down",
      A: "left",
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      handleMove(direction);
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleMove]);

  const endSwipe = (x: number, y: number) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;

    const dx = x - start.x;
    const dy = y - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      handleMove(dx > 0 ? "right" : "left");
    } else {
      handleMove(dy > 0 ? "down" : "up");
    }
  };

  const message = over ? "Game over!" : won && !keepPlaying ? "You win!" : null;

  return (
    <main className="game-shell">
      <section
        className="board-wrap"
        aria-label="2048 game board"
        onPointerDown={(event) => {
          swipeStart.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => endSwipe(event.clientX, event.clientY)}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        <div className="board" role="grid" aria-live="polite">
          {board.flatMap((row, y) =>
            row.map((value, x) => (
              <div
                className={tileClass(value)}
                role="gridcell"
                aria-label={value ? String(value) : "empty"}
                key={`${y}-${x}-${value}`}
              >
                {value || ""}
              </div>
            )),
          )}
        </div>

        {message && (
          <div className={`message ${over ? "" : "won"}`} role="dialog">
            <p>{message}</p>
            <div className="message-actions">
              {!over && (
                <button
                  className="message-button"
                  type="button"
                  onClick={() => setKeepPlaying(true)}
                >
                  Keep going
                </button>
              )}
              <button className="message-button" type="button" onClick={restart}>
                Try again
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
