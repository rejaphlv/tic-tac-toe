"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { sfx, music, setSfxEnabled } from "@/lib/sfx";

type Player = "P1" | "P2";
type Cell = Player | null;

const MARKS: Record<Player, string> = { P1: "🐰", P2: "🐻" };
const NAMES: Record<Player, string> = { P1: "Player 1", P2: "Player 2" };

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcWinner(board: Cell[]) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a] as Player, line: [a, b, c] };
    }
  }
  return null;
}

export default function Home() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [starter, setStarter] = useState<Player>("P1");
  const [turn, setTurn] = useState<Player>("P1");
  const [scores, setScores] = useState({ P1: 0, P2: 0, draws: 0 });
  const [sfxOn, setSfxOn] = useState(true);
  const [musicOn, setMusicOn] = useState(false);

  const result = calcWinner(board);
  const isDraw = !result && board.every(Boolean);
  const gameOver = !!result || isDraw;

  useEffect(() => () => music.stop(), []);

  function handleClick(i: number) {
    if (board[i] || gameOver) return;

    const next = [...board];
    next[i] = turn;
    setBoard(next);

    turn === "P1" ? sfx.placeP1() : sfx.placeP2();

    const w = calcWinner(next);
    if (w) {
      setScores((s) => ({ ...s, [w.player]: s[w.player] + 1 }));
      setTimeout(() => sfx.win(), 250);
    } else if (next.every(Boolean)) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      setTimeout(() => sfx.draw(), 250);
    } else {
      setTurn(turn === "P1" ? "P2" : "P1");
    }
  }

  function newGame() {
    // Pemain yang memulai bergantian tiap ronde agar adil
    const nextStarter: Player = starter === "P1" ? "P2" : "P1";
    setStarter(nextStarter);
    setTurn(nextStarter);
    setBoard(Array(9).fill(null));
    sfx.reset();
  }

  function resetScores() {
    setScores({ P1: 0, P2: 0, draws: 0 });
    sfx.reset();
  }

  function toggleMusic() {
    if (musicOn) music.stop();
    else music.start();
    setMusicOn(!musicOn);
  }

  function toggleSfx() {
    setSfxEnabled(!sfxOn);
    setSfxOn(!sfxOn);
  }

  const status = result
    ? `🎉 ${NAMES[result.player]} wins! ${MARKS[result.player]}`
    : isDraw
    ? "🤝 It's a draw!"
    : `${MARKS[turn]} ${NAMES[turn]}'s turn`;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 bg-linear-to-br from-violet-200 via-pink-100 to-sky-100">
      <header className="text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-violet-600 drop-shadow-sm">
          Tic-Tac-Toe ✨
        </h1>
        <p className="text-violet-400 mt-1">A cozy game for two players</p>
      </header>

      {/* Scoreboard */}
      <Card className="w-full max-w-sm p-4 bg-white/70 backdrop-blur border-2 border-violet-200 rounded-3xl shadow-lg">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-violet-100 py-2">
            <div className="text-2xl">{MARKS.P1}</div>
            <div className="text-xs text-violet-500">Player 1</div>
            <div className="text-2xl font-bold text-violet-700">{scores.P1}</div>
          </div>
          <div className="rounded-2xl bg-amber-100 py-2">
            <div className="text-2xl">🤝</div>
            <div className="text-xs text-amber-600">Draws</div>
            <div className="text-2xl font-bold text-amber-700">{scores.draws}</div>
          </div>
          <div className="rounded-2xl bg-pink-100 py-2">
            <div className="text-2xl">{MARKS.P2}</div>
            <div className="text-xs text-pink-500">Player 2</div>
            <div className="text-2xl font-bold text-pink-700">{scores.P2}</div>
          </div>
        </div>
      </Card>

      {/* Status */}
      <p
        aria-live="polite"
        className="text-xl sm:text-2xl font-semibold text-violet-700 min-h-8"
      >
        {status}
      </p>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-3xl bg-white/60 border-2 border-violet-200 shadow-xl">
        {board.map((cell, i) => {
          const isWin = result?.line.includes(i);
          return (
            <button
              key={i}
              onClick={() => handleClick(i)}
              disabled={!!cell || gameOver}
              aria-label={`Cell ${i + 1}${cell ? `, ${NAMES[cell]}` : ", empty"}`}
              className={[
                "size-24 sm:size-28 rounded-2xl text-5xl sm:text-6xl",
                "flex items-center justify-center transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300",
                isWin
                  ? "bg-yellow-200 animate-bounce"
                  : cell
                  ? "bg-violet-100"
                  : "bg-violet-50 hover:bg-violet-200 hover:scale-105 active:scale-95 cursor-pointer",
              ].join(" ")}
            >
              {cell && <span className="animate-pop">{MARKS[cell]}</span>}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          onClick={newGame}
          size="lg"
          className="rounded-full bg-violet-500 hover:bg-violet-600 text-white px-8 text-base"
        >
          🔄 New Game
        </Button>
        <Button
          onClick={resetScores}
          variant="outline"
          size="lg"
          className="rounded-full border-violet-300 text-violet-600"
        >
          Reset Scores
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          onClick={toggleSfx}
          variant="secondary"
          className="rounded-full bg-pink-100 text-pink-600 hover:bg-pink-200"
        >
          {sfxOn ? "🔊 Sound: On" : "🔇 Sound: Off"}
        </Button>
        <Button
          onClick={toggleMusic}
          variant="secondary"
          className="rounded-full bg-sky-100 text-sky-600 hover:bg-sky-200"
        >
          {musicOn ? "🎵 Music: On" : "🎵 Music: Off"}
        </Button>
      </div>
    </main>
  );
}