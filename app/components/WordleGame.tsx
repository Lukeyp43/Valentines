"use client";

import { useState, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const ANSWER = "VALENTINE";
const WORD_LENGTH = 9;
const MAX_GUESSES = 6;
const VALENTINE = ANSWER.split("");

type TileState = "correct" | "present" | "absent" | "empty";
type Phase = "playing" | "won" | "transitioning" | "proposal";

interface WordleGameProps {
  onYes: () => void;
}

function evaluateGuess(guess: string, answer: string): TileState[] {
  const result: TileState[] = new Array(guess.length).fill("absent");
  const answerArr = answer.split("");
  const guessArr = guess.split("");

  // First pass: exact matches (green)
  for (let i = 0; i < guessArr.length; i++) {
    if (guessArr[i] === answerArr[i]) {
      result[i] = "correct";
      answerArr[i] = "#";
      guessArr[i] = "*";
    }
  }

  // Second pass: present but wrong position (yellow)
  for (let i = 0; i < guessArr.length; i++) {
    if (guessArr[i] === "*") continue;
    const idx = answerArr.indexOf(guessArr[i]);
    if (idx !== -1) {
      result[i] = "present";
      answerArr[idx] = "#";
    }
  }

  return result;
}

export default function WordleGame({ onYes }: WordleGameProps) {
  // ── Game state ──
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [shakeRow, setShakeRow] = useState(-1);
  const [revealingRow, setRevealingRow] = useState(-1);
  const [revealedTiles, setRevealedTiles] = useState<Set<string>>(new Set());
  const [phase, setPhase] = useState<Phase>("playing");

  // ── Transition state ──
  const winRowRef = useRef<HTMLDivElement>(null);
  const [tileOffset, setTileOffset] = useState<number | null>(null);

  // ── Proposal state ──
  const [typedText, setTypedText] = useState("");
  const [showQuestion, setShowQuestion] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [noEscaped, setNoEscaped] = useState(false);
  const [noCount, setNoCount] = useState(0);

  const winRowIdx = guesses.findIndex((g) => g === ANSWER);
  const fullText = "Will you be my";
  const isPostWin = phase !== "playing";
  const showFloating = phase === "transitioning" || phase === "proposal";

  // ── Measure winning row position for floating tiles ──
  useLayoutEffect(() => {
    if (
      (phase === "transitioning" || phase === "proposal") &&
      tileOffset === null
    ) {
      if (winRowRef.current) {
        const wRect = winRowRef.current.getBoundingClientRect();
        setTileOffset(wRect.top + wRect.height / 2 - window.innerHeight / 2);
      } else {
        // Fallback: if ref isn't available, use 0 (tiles appear at center)
        setTileOffset(0);
      }
    }
  }, [phase, tileOffset]);

  // ── Typing animation for proposal phase ──
  useEffect(() => {
    if (phase !== "proposal") return;
    let cancelled = false;
    const timeout = setTimeout(() => {
      let idx = 0;
      const interval = setInterval(() => {
        if (cancelled) {
          clearInterval(interval);
          return;
        }
        idx++;
        setTypedText(fullText.slice(0, idx));
        if (idx >= fullText.length) {
          clearInterval(interval);
          setTimeout(() => {
            if (!cancelled) setShowQuestion(true);
          }, 500);
          setTimeout(() => {
            if (!cancelled) setShowButtons(true);
          }, 1200);
        }
      }, 90);
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [phase, fullText]);

  // ── Submit guess ──
  const submitGuess = useCallback(() => {
    if (currentGuess.length !== WORD_LENGTH) {
      setShakeRow(guesses.length);
      setTimeout(() => setShakeRow(-1), 600);
      return;
    }

    const upperGuess = currentGuess.toUpperCase();
    const newGuesses = [...guesses, upperGuess];
    const rowIdx = newGuesses.length - 1;
    setGuesses(newGuesses);
    setCurrentGuess("");
    setRevealingRow(rowIdx);

    // Per-tile color change at each tile's flip midpoint
    for (let i = 0; i < WORD_LENGTH; i++) {
      const midpointMs = i * 180 + 225;
      setTimeout(() => {
        setRevealedTiles((prev) => new Set(prev).add(`${rowIdx}-${i}`));
      }, midpointMs);
    }

    // After ALL tiles finish flipping
    const allRevealTime = (WORD_LENGTH - 1) * 180 + 500;
    setTimeout(() => {
      setRevealingRow(-1);

      if (upperGuess === ANSWER) {
        setGameOver(true);
        // Phase 1: "won" – winning tiles bounce, everything else fades
        setPhase("won");
        // Phase 2: "transitioning" – floating tiles appear & move to center
        setTimeout(() => {
          setPhase("transitioning");
          // Phase 3: "proposal" – text, ?, buttons
          setTimeout(() => setPhase("proposal"), 1200);
        }, 1200);
      } else if (newGuesses.length >= MAX_GUESSES) {
        setGameOver(true);
      }
    }, allRevealTime);
  }, [currentGuess, guesses]);

  // ── Key handler ──
  const handleKey = useCallback(
    (key: string) => {
      if (gameOver || revealingRow >= 0) return;
      if (key === "ENTER") submitGuess();
      else if (key === "BACKSPACE") setCurrentGuess((p) => p.slice(0, -1));
      else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH)
        setCurrentGuess((p) => p + key);
    },
    [currentGuess, gameOver, revealingRow, submitGuess]
  );

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Enter") handleKey("ENTER");
      else if (e.key === "Backspace") handleKey("BACKSPACE");
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [handleKey]);

  // ── Keyboard letter state (updates per-tile now) ──
  const getKeyState = (letter: string): TileState => {
    let best: TileState = "empty" as TileState;
    for (let g = 0; g < guesses.length; g++) {
      const guess = guesses[g];
      const states = evaluateGuess(guess, ANSWER);
      for (let i = 0; i < guess.length; i++) {
        if (!revealedTiles.has(`${g}-${i}`)) continue;
        if (guess[i] === letter) {
          const s = states[i];
          if (s === "correct") return "correct";
          if (s === "present" && best !== ("correct" as TileState))
            best = "present";
          if (s === "absent" && best === ("empty" as TileState))
            best = "absent";
        }
      }
    }
    return best;
  };

  const keyboardRows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "DEL"],
  ];

  const tileColor = (state: TileState) => {
    switch (state) {
      case "correct":
        return "bg-emerald-500 border-emerald-500 text-white";
      case "present":
        return "bg-amber-500 border-amber-500 text-white";
      case "absent":
        return "bg-gray-500 border-gray-500 text-white";
      default:
        return "bg-white border-rose-200";
    }
  };

  const keyColor = (state: TileState) => {
    switch (state) {
      case "correct":
        return "bg-emerald-500 text-white border-emerald-600";
      case "present":
        return "bg-amber-500 text-white border-amber-600";
      case "absent":
        return "bg-gray-400 text-white border-gray-500";
      default:
        return "bg-white text-gray-800 border-gray-300 hover:bg-gray-100";
    }
  };

  const resetGame = () => {
    setGuesses([]);
    setCurrentGuess("");
    setGameOver(false);
    setShakeRow(-1);
    setRevealingRow(-1);
    setRevealedTiles(new Set());
    setPhase("playing");
    setTileOffset(null);
  };

  const moveNoButton = () => {
    setNoEscaped(true);
    setNoCount((p) => p + 1);
    const maxX = Math.min(window.innerWidth * 0.35, 250);
    const maxY = Math.min(window.innerHeight * 0.3, 180);
    setNoPos({
      x: (Math.random() - 0.5) * maxX * 2,
      y: (Math.random() - 0.5) * maxY * 2,
    });
  };

  const noMessages = [
    "No",
    "Are you sure?",
    "Really?",
    "Think again!",
    "Pretty please?",
    "Come on!",
    "Last chance...",
    "You can't!",
  ];

  return (
    <motion.div
      className="min-h-screen relative"
      style={{ backgroundColor: "#FFF8F0" }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* ═══════════ WORDLE GAME LAYER ═══════════ */}
      {phase !== "proposal" && (
        <div className="min-h-screen flex flex-col items-center justify-center px-2 py-6">
          {/* Hint text */}
          <motion.p
            className="text-rose-400 text-base md:text-lg mb-5 font-medium text-center"
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: phase === "playing" ? 1 : 0, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Guess the 9-letter word...
          </motion.p>

          {/* Wordle Grid */}
          <div className="flex flex-col gap-[5px] sm:gap-1.5 mb-6">
            {Array.from({ length: MAX_GUESSES }).map((_, rowIdx) => {
              const isSubmitted = rowIdx < guesses.length;
              const isCurrentRow = rowIdx === guesses.length && !gameOver;
              const word = isSubmitted
                ? guesses[rowIdx]
                : isCurrentRow
                ? currentGuess
                : "";
              const states = isSubmitted
                ? evaluateGuess(guesses[rowIdx], ANSWER)
                : [];
              const isRevealing = revealingRow === rowIdx;
              const isShaking = shakeRow === rowIdx;
              const isWinRow = rowIdx === winRowIdx;
              const isWonBounce =
                isWinRow && phase === "won" && revealingRow < 0;

              return (
                <motion.div
                  key={rowIdx}
                  ref={isWinRow ? winRowRef : undefined}
                  className="flex gap-[5px] sm:gap-1.5"
                  animate={{
                    // Non-win rows fade during won/transitioning phases
                    opacity: isPostWin && !isWinRow ? 0 : 1,
                    ...(isShaking
                      ? { x: [0, -8, 8, -8, 8, -4, 4, 0] }
                      : {}),
                  }}
                  transition={{ duration: isShaking ? 0.5 : 0.6 }}
                  // Win row becomes invisible when floating tiles take over
                  style={{
                    visibility:
                      isWinRow && tileOffset !== null ? "hidden" : "visible",
                  }}
                >
                  {Array.from({ length: WORD_LENGTH }).map((_, colIdx) => {
                    const letter = word[colIdx] || "";
                    const state = isSubmitted ? states[colIdx] : "empty";
                    const delay = colIdx * 0.18;
                    const isRevealed = revealedTiles.has(
                      `${rowIdx}-${colIdx}`
                    );

                    return (
                      <motion.div
                        key={colIdx}
                        className={`
                          w-[34px] h-[34px] sm:w-11 sm:h-11 md:w-[52px] md:h-[52px]
                          flex items-center justify-center
                          text-sm sm:text-lg md:text-xl font-bold
                          border-2 rounded-lg select-none
                          ${
                            isSubmitted && isRevealed
                              ? tileColor(state)
                              : letter
                              ? "border-rose-400 bg-white"
                              : "border-rose-200 bg-white/80"
                          }
                        `}
                        animate={
                          isWonBounce
                            ? {
                                y: [0, -12, 0],
                                transition: {
                                  delay: colIdx * 0.08,
                                  duration: 0.35,
                                },
                              }
                            : isRevealing
                            ? {
                                rotateX: [0, 90, 0],
                                transition: {
                                  delay,
                                  duration: 0.45,
                                  ease: "easeInOut",
                                },
                              }
                            : letter && !isSubmitted
                            ? {
                                scale: [0.8, 1.1, 1],
                                transition: { duration: 0.12 },
                              }
                            : {}
                        }
                        style={{
                          perspective: "400px",
                          transformStyle: "preserve-3d",
                        }}
                      >
                        {letter}
                      </motion.div>
                    );
                  })}
                </motion.div>
              );
            })}
          </div>

          {/* On-screen Keyboard */}
          <motion.div
            className="flex flex-col items-center gap-[5px] sm:gap-1.5 w-full max-w-lg"
            animate={{ opacity: phase === "playing" ? 1 : 0 }}
            transition={{ duration: 0.5 }}
          >
            {keyboardRows.map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex gap-[4px] sm:gap-1.5 justify-center"
              >
                {row.map((key) => {
                  const isSpecial = key === "ENTER" || key === "DEL";
                  const keyState = isSpecial ? "empty" : getKeyState(key);

                  return (
                    <motion.button
                      key={key}
                      onClick={() =>
                        handleKey(key === "DEL" ? "BACKSPACE" : key)
                      }
                      className={`
                        ${
                          isSpecial
                            ? "px-2 sm:px-3 md:px-4 text-xs sm:text-sm"
                            : "w-[28px] sm:w-9 md:w-10 text-sm sm:text-base"
                        }
                        h-11 sm:h-[50px] md:h-14
                        rounded-lg font-bold border
                        transition-all duration-200 cursor-pointer
                        ${keyColor(keyState)}
                      `}
                      whileTap={{ scale: 0.9 }}
                    >
                      {key}
                    </motion.button>
                  );
                })}
              </div>
            ))}
          </motion.div>

          {/* Game over - lost */}
          {gameOver && winRowIdx < 0 && (
            <motion.div
              className="mt-6 text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-rose-600 font-medium mb-3">
                So close! Don&apos;t give up!
              </p>
              <button
                onClick={resetGame}
                className="px-6 py-2.5 bg-rose-500 text-white rounded-full font-medium
                  hover:bg-rose-600 transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </div>
      )}

      {/* ═══════════ FLOATING TILES + PROPOSAL OVERLAY ═══════════ */}
      {showFloating && tileOffset !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "#FFF8F0" }}
        >
          <div className="flex flex-col items-center">
            {/* Text spacer (fixed height so tiles don't shift when text appears) */}
            <div className="h-14 md:h-20 mb-2 md:mb-4 flex items-end justify-center">
              {phase === "proposal" && typedText && (
                <motion.span
                  className="font-cursive text-4xl md:text-5xl lg:text-6xl"
                  style={{ color: "#9f1239" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {typedText}
                  {typedText.length < fullText.length && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      |
                    </motion.span>
                  )}
                </motion.span>
              )}
            </div>

            {/* VALENTINE tiles — animate from winning row position to center */}
            <motion.div
              className="flex items-center gap-[5px] sm:gap-1.5 mb-6 md:mb-10"
              initial={{ y: tileOffset }}
              animate={{ y: 0 }}
              transition={{
                duration: 1,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              {VALENTINE.map((letter, i) => (
                <div
                  key={i}
                  className="w-[34px] h-[34px] sm:w-11 sm:h-11 md:w-[52px] md:h-[52px]
                    flex items-center justify-center
                    text-sm sm:text-lg md:text-xl font-bold
                    border-2 rounded-lg select-none
                    bg-emerald-500 border-emerald-500 text-white"
                  style={{ boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }}
                >
                  {letter}
                </div>
              ))}

              {/* Question mark */}
              <AnimatePresence>
                {showQuestion && (
                  <motion.span
                    className="font-cursive text-4xl md:text-5xl lg:text-6xl ml-1"
                    style={{ color: "#9f1239" }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 15,
                    }}
                  >
                    ?
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Yes / No buttons */}
            <div className="h-16">
              <AnimatePresence>
                {showButtons && (
                  <motion.div
                    className="flex items-center gap-6 relative"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    {/* Yes button */}
                    <motion.button
                      onClick={onYes}
                      className="px-10 py-4 rounded-full text-lg font-semibold text-white cursor-pointer
                        shadow-lg shadow-rose-500/30 hover:shadow-xl hover:shadow-rose-500/40
                        transition-shadow duration-300"
                      style={{
                        background: "linear-gradient(135deg, #fb7185, #e11d48)",
                      }}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Yes!
                    </motion.button>

                    {/* No button — runs away */}
                    <motion.button
                      onMouseEnter={moveNoButton}
                      onTouchStart={moveNoButton}
                      onClick={moveNoButton}
                      className="px-10 py-4 rounded-full text-lg font-semibold cursor-pointer
                        border-2 transition-colors duration-200"
                      style={{
                        background: noEscaped ? "#fee2e2" : "#f3f4f6",
                        borderColor: noEscaped ? "#fca5a5" : "#d1d5db",
                        color: noEscaped ? "#ef4444" : "#6b7280",
                      }}
                      animate={{ x: noPos.x, y: noPos.y }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                      }}
                      whileHover={{ scale: noEscaped ? 0.9 : 1 }}
                    >
                      {noMessages[Math.min(noCount, noMessages.length - 1)]}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
