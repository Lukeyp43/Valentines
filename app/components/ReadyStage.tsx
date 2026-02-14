"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface ReadyStageProps {
  onNext: () => void;
}

// Pre-defined floating elements for visual richness
const hearts = [
  { x: "8%", y: "12%", size: 70, delay: 0, dur: 5.5, rot: 10 },
  { x: "22%", y: "65%", size: 55, delay: 1.2, dur: 6.2, rot: -8 },
  { x: "38%", y: "25%", size: 85, delay: 0.6, dur: 7, rot: 15 },
  { x: "52%", y: "78%", size: 45, delay: 2.0, dur: 5.8, rot: -12 },
  { x: "68%", y: "18%", size: 65, delay: 0.9, dur: 6.5, rot: 6 },
  { x: "82%", y: "52%", size: 50, delay: 1.5, dur: 5.2, rot: -5 },
  { x: "15%", y: "42%", size: 40, delay: 2.3, dur: 6.8, rot: 20 },
  { x: "45%", y: "55%", size: 60, delay: 0.3, dur: 5.0, rot: -15 },
  { x: "75%", y: "38%", size: 48, delay: 1.8, dur: 7.2, rot: 8 },
  { x: "30%", y: "85%", size: 38, delay: 2.5, dur: 5.5, rot: -10 },
];

const roses = [
  { x: "18%", y: "30%", size: 90, delay: 0.4, dur: 6.5, rot: -5 },
  { x: "55%", y: "15%", size: 75, delay: 1.0, dur: 7.0, rot: 12 },
  { x: "35%", y: "70%", size: 100, delay: 1.8, dur: 5.8, rot: -8 },
  { x: "72%", y: "65%", size: 65, delay: 0.7, dur: 6.2, rot: 15 },
  { x: "88%", y: "25%", size: 80, delay: 2.2, dur: 7.5, rot: -3 },
  { x: "5%", y: "75%", size: 70, delay: 1.4, dur: 6.0, rot: 10 },
];

const sparkles = Array.from({ length: 25 }, (_, i) => ({
  x: `${Math.random() * 100}%`,
  y: `${Math.random() * 100}%`,
  size: 3 + Math.random() * 5,
  delay: Math.random() * 4,
  dur: 1.5 + Math.random() * 2,
}));

// SVG Heart with 3D gradient look
function Heart3D({ id, size }: { id: number; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        filter: `drop-shadow(3px 5px ${size / 8}px rgba(150,20,50,0.35))`,
      }}
    >
      <defs>
        <linearGradient id={`hg${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff9aab" />
          <stop offset="35%" stopColor="#e74c3c" />
          <stop offset="70%" stopColor="#c0392b" />
          <stop offset="100%" stopColor="#96172b" />
        </linearGradient>
        <radialGradient id={`hs${id}`} cx="35%" cy="28%" r="30%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <path
        d="M50 90C50 90 8 60 8 32C8 14 22 2 36 2C44 2 50 10 50 10C50 10 56 2 64 2C78 2 92 14 92 32C92 60 50 90 50 90Z"
        fill={`url(#hg${id})`}
      />
      <path
        d="M50 90C50 90 8 60 8 32C8 14 22 2 36 2C44 2 50 10 50 10C50 10 56 2 64 2C78 2 92 14 92 32C92 60 50 90 50 90Z"
        fill={`url(#hs${id})`}
      />
    </svg>
  );
}

export default function ReadyStage({ onNext }: ReadyStageProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <motion.div
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 30% 50%, #FFF8F0 0%, #ffe4e6 40%, #fecdd3 70%, #fda4af 100%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -80 }}
      transition={{ duration: 0.7 }}
    >
      {/* Sparkle particles */}
      {sparkles.map((s, i) => (
        <motion.div
          key={`sparkle-${i}`}
          className="absolute rounded-full"
          style={{
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            background: "radial-gradient(circle, rgba(255,255,255,0.9), rgba(253,164,175,0.4))",
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: s.dur,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Floating Hearts */}
      {hearts.map((h, i) => (
        <motion.div
          key={`heart-${i}`}
          className="absolute"
          style={{
            left: h.x,
            top: h.y,
            perspective: "600px",
          }}
          initial={{ opacity: 0, scale: 0, rotate: h.rot }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: h.rot,
            y: [0, -20, -8, -25, 0],
            rotateY: [0, 15, -10, 8, 0],
          }}
          transition={{
            opacity: { duration: 0.6, delay: h.delay },
            scale: { type: "spring", stiffness: 200, delay: h.delay },
            y: { duration: h.dur, repeat: Infinity, ease: "easeInOut", delay: h.delay },
            rotateY: { duration: h.dur * 1.2, repeat: Infinity, ease: "easeInOut", delay: h.delay },
          }}
        >
          <Heart3D id={i} size={h.size} />
        </motion.div>
      ))}

      {/* Floating Roses (using rose.png) */}
      {roses.map((r, i) => (
        <motion.div
          key={`rose-${i}`}
          className="absolute"
          style={{
            left: r.x,
            top: r.y,
            perspective: "800px",
          }}
          initial={{ opacity: 0, scale: 0, rotate: r.rot }}
          animate={{
            opacity: 0.9,
            scale: 1,
            rotate: r.rot,
            y: [0, -18, -30, -12, 0],
            rotateY: [0, -12, 8, -6, 0],
            rotateX: [0, 5, -3, 4, 0],
          }}
          transition={{
            opacity: { duration: 0.8, delay: r.delay },
            scale: { type: "spring", stiffness: 150, delay: r.delay },
            y: { duration: r.dur, repeat: Infinity, ease: "easeInOut", delay: r.delay },
            rotateY: { duration: r.dur * 1.1, repeat: Infinity, ease: "easeInOut", delay: r.delay },
            rotateX: { duration: r.dur * 0.9, repeat: Infinity, ease: "easeInOut", delay: r.delay },
          }}
        >
          <img
            src="/rose.png"
            alt=""
            width={r.size}
            height={r.size}
            className="object-contain pointer-events-none select-none"
            style={{
              filter: `drop-shadow(4px 6px ${r.size / 6}px rgba(100,10,30,0.3))`,
              width: r.size,
              height: r.size,
            }}
          />
        </motion.div>
      ))}

      {/* Center panel with glass morphism */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6">
        <motion.div
          className="text-center p-10 md:p-14 rounded-3xl max-w-md"
          style={{
            background: "rgba(255, 248, 240, 0.75)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            boxShadow: "0 8px 32px rgba(190, 18, 60, 0.12), inset 0 1px 0 rgba(255,255,255,0.6)",
            border: "1px solid rgba(253, 164, 175, 0.3)",
          }}
          initial={{ opacity: 0, scale: 0.8, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, type: "spring", stiffness: 120 }}
        >
          {/* Decorative heart above text */}
          <motion.div
            className="flex justify-center mb-6"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 100 100"
              style={{ filter: "drop-shadow(2px 3px 5px rgba(225,29,72,0.25))" }}
            >
              <defs>
                <linearGradient id="panelHeart" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>
              <path
                d="M50 88C50 88 10 60 10 33C10 15 23 4 36 4C44 4 50 11 50 11C50 11 56 4 64 4C77 4 90 15 90 33C90 60 50 88 50 88Z"
                fill="url(#panelHeart)"
              />
            </svg>
          </motion.div>

          <motion.h2
            className="text-3xl md:text-4xl font-serif mb-3"
            style={{ color: "#881337" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            Are you ready
          </motion.h2>
          <motion.h2
            className="text-3xl md:text-4xl font-serif italic mb-8"
            style={{ color: "#9f1239" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
          >
            to play?
          </motion.h2>

          <motion.button
            onClick={onNext}
            className="px-10 py-4 rounded-full text-lg font-medium text-white cursor-pointer
              shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/30 
              transition-shadow duration-300"
            style={{ background: "linear-gradient(135deg, #fb7185, #e11d48)" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Yes, I&apos;m ready!
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}
