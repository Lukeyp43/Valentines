"use client";

import { motion } from "framer-motion";

interface LandingProps {
  onNext: () => void;
}

export default function Landing({ onNext }: LandingProps) {
  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: "#FFF8F0" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6 }}
    >
      {/* Decorative heart */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
      >
        <svg
          width="56"
          height="56"
          viewBox="0 0 100 100"
          className="mb-8"
          style={{ filter: "drop-shadow(2px 4px 6px rgba(190,18,60,0.2))" }}
        >
          <defs>
            <linearGradient id="landingHeart" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>
          <path
            d="M50 88C50 88 10 60 10 33C10 15 23 4 36 4C44 4 50 11 50 11C50 11 56 4 64 4C77 4 90 15 90 33C90 60 50 88 50 88Z"
            fill="url(#landingHeart)"
          />
        </svg>
      </motion.div>

      {/* Title */}
      <motion.h1
        className="text-4xl md:text-5xl lg:text-6xl font-serif text-center leading-tight tracking-tight"
        style={{ color: "#881337" }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        Do you want to play
        <br />
        <span className="italic">Luke&apos;s Valentine Game?</span>
      </motion.h1>

      {/* Subtle decorative line */}
      <motion.div
        className="w-24 h-[2px] my-8 rounded-full"
        style={{ background: "linear-gradient(90deg, transparent, #fda4af, transparent)" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, delay: 0.9 }}
      />

      {/* Button */}
      <motion.button
        onClick={onNext}
        className="px-10 py-4 rounded-full text-lg font-medium text-white cursor-pointer
          shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/30 
          transition-shadow duration-300"
        style={{ background: "linear-gradient(135deg, #fb7185, #e11d48)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.2 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Yes, let&apos;s play!
      </motion.button>
    </motion.div>
  );
}
