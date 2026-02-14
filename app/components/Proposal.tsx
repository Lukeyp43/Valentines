"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ProposalProps {
  onYes: () => void;
}

const VALENTINE = "VALENTINE".split("");

export default function Proposal({ onYes }: ProposalProps) {
  const [showTiles, setShowTiles] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [showQuestion, setShowQuestion] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [noEscaped, setNoEscaped] = useState(false);
  const [noCount, setNoCount] = useState(0);

  const fullText = "Sofia, will you be my";

  // Animation timeline
  useEffect(() => {
    // Step 1: Show VALENTINE tiles
    const t1 = setTimeout(() => setShowTiles(true), 600);

    // Step 2: Start typing "Sofia, will you be my"
    const t2 = setTimeout(() => {
      let idx = 0;
      const interval = setInterval(() => {
        idx++;
        setTypedText(fullText.slice(0, idx));
        if (idx >= fullText.length) {
          clearInterval(interval);
          // Step 3: Show question mark
          setTimeout(() => setShowQuestion(true), 500);
          // Step 4: Show buttons
          setTimeout(() => setShowButtons(true), 1200);
        }
      }, 90);
    }, 1800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const moveNoButton = () => {
    setNoEscaped(true);
    setNoCount((prev) => prev + 1);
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
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: "#FFF8F0" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="flex flex-col items-center">
        {/* Typing text: "Sofia, will you be my" */}
        <motion.div
          className="mb-4 md:mb-6 h-12 md:h-16 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: typedText ? 1 : 0 }}
        >
          <span
            className="font-cursive text-4xl md:text-5xl lg:text-6xl"
            style={{ color: "#9f1239" }}
          >
            {typedText}
            {typedText && typedText.length < fullText.length && (
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                |
              </motion.span>
            )}
          </span>
        </motion.div>

        {/* VALENTINE tiles + question mark */}
        <div className="flex items-center gap-1 sm:gap-1.5 mb-8 md:mb-12">
          <AnimatePresence>
            {showTiles &&
              VALENTINE.map((letter, i) => (
                <motion.div
                  key={i}
                  className="w-9 h-9 sm:w-11 sm:h-11 md:w-14 md:h-14 flex items-center justify-center
                    text-sm sm:text-lg md:text-2xl font-bold rounded-lg text-white select-none"
                  style={{
                    background: "linear-gradient(135deg, #34d399, #10b981)",
                    boxShadow: "0 4px 12px rgba(16,185,129,0.3)",
                  }}
                  initial={{ opacity: 0, scale: 0, rotateY: 180 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                    delay: i * 0.08,
                  }}
                >
                  {letter}
                </motion.div>
              ))}
          </AnimatePresence>

          {/* Question mark */}
          <AnimatePresence>
            {showQuestion && (
              <motion.span
                className="font-cursive text-4xl md:text-5xl lg:text-6xl ml-1"
                style={{ color: "#9f1239" }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
              >
                ?
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Yes/No buttons */}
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
                style={{ background: "linear-gradient(135deg, #fb7185, #e11d48)" }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
              >
                Yes!
              </motion.button>

              {/* No button - runs away */}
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
                animate={{
                  x: noPos.x,
                  y: noPos.y,
                }}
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
    </motion.div>
  );
}
