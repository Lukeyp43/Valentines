"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

// Photo data - replace src with your actual photo paths in public/photos/
const photos = [
  { id: 1, rotation: -3, gradient: "from-rose-200 to-pink-300" },
  { id: 2, rotation: 2, gradient: "from-pink-200 to-fuchsia-300" },
  { id: 3, rotation: -1.5, gradient: "from-red-200 to-rose-300" },
  { id: 4, rotation: 3, gradient: "from-fuchsia-200 to-purple-300" },
  { id: 5, rotation: -2, gradient: "from-rose-300 to-pink-200" },
  { id: 6, rotation: 1, gradient: "from-pink-300 to-rose-200" },
];

// Decorative stickers positioned around the collage
const stickers = [
  { type: "heart", x: "5%", y: "15%", size: 30, rot: -15 },
  { type: "heart", x: "92%", y: "10%", size: 24, rot: 20 },
  { type: "heart", x: "48%", y: "5%", size: 22, rot: 10 },
  { type: "rose", x: "3%", y: "55%", size: 40, rot: -10 },
  { type: "rose", x: "95%", y: "50%", size: 35, rot: 15 },
  { type: "heart", x: "10%", y: "88%", size: 28, rot: -20 },
  { type: "heart", x: "88%", y: "85%", size: 26, rot: 25 },
  { type: "rose", x: "50%", y: "92%", size: 38, rot: 5 },
  { type: "heart", x: "30%", y: "50%", size: 20, rot: -5 },
  { type: "heart", x: "72%", y: "48%", size: 18, rot: 12 },
];

// Floating background hearts
const bgHearts = Array.from({ length: 15 }, (_, i) => ({
  x: `${5 + Math.random() * 90}%`,
  y: `${5 + Math.random() * 90}%`,
  size: 12 + Math.random() * 24,
  delay: Math.random() * 3,
  dur: 4 + Math.random() * 4,
  opacity: 0.08 + Math.random() * 0.12,
}));

function MiniHeart({ size, color = "#e11d48" }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path
        d="M50 88C50 88 10 60 10 33C10 15 23 4 36 4C44 4 50 11 50 11C50 11 56 4 64 4C77 4 90 15 90 33C90 60 50 88 50 88Z"
        fill={color}
      />
    </svg>
  );
}

export default function Celebration() {
  const [photoErrors, setPhotoErrors] = useState<Set<number>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Confetti bursts
    const burst = () => {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#fb7185", "#e11d48", "#f43f5e", "#fda4af", "#10b981", "#fbbf24"],
      });
    };

    // Initial burst
    burst();
    setTimeout(burst, 300);
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#fb7185", "#e11d48", "#fda4af"],
      });
    }, 600);
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#fb7185", "#e11d48", "#fda4af"],
      });
    }, 800);

    // Periodic confetti
    const interval = setInterval(() => {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { x: Math.random(), y: Math.random() * 0.4 },
        colors: ["#fb7185", "#e11d48", "#fda4af", "#fbbf24"],
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handlePhotoError = (id: number) => {
    setPhotoErrors((prev) => new Set(prev).add(id));
  };

  if (!mounted) return null;

  return (
    <motion.div
      className="min-h-screen relative overflow-x-hidden pb-16"
      style={{
        background: "linear-gradient(180deg, #FFF8F0 0%, #ffe4e6 30%, #fecdd3 60%, #fda4af 100%)",
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {/* Background floating hearts */}
      {bgHearts.map((h, i) => (
        <motion.div
          key={`bg-${i}`}
          className="absolute pointer-events-none"
          style={{ left: h.x, top: h.y, opacity: h.opacity }}
          animate={{
            y: [0, -15, -5, -20, 0],
            rotate: [0, 5, -3, 4, 0],
          }}
          transition={{
            duration: h.dur,
            delay: h.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <MiniHeart size={h.size} color="#e11d48" />
        </motion.div>
      ))}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center pt-12 sm:pt-16 md:pt-20 px-4">
        {/* Title */}
        <motion.div
          className="text-center mb-10 md:mb-14"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold mb-3"
            style={{ color: "#881337" }}
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            Happy Valentine&apos;s Day!
          </motion.h1>
          <motion.div
            className="flex items-center justify-center gap-2 mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <div
              className="h-[1px] w-16 sm:w-24"
              style={{
                background: "linear-gradient(90deg, transparent, #fda4af)",
              }}
            />
            <MiniHeart size={20} color="#fb7185" />
            <div
              className="h-[1px] w-16 sm:w-24"
              style={{
                background: "linear-gradient(90deg, #fda4af, transparent)",
              }}
            />
          </motion.div>
        </motion.div>

        {/* Photo Collage */}
        <div className="relative w-full max-w-3xl mx-auto">
          {/* Stickers around the collage */}
          {stickers.map((s, i) => (
            <motion.div
              key={`sticker-${i}`}
              className="absolute z-20 pointer-events-none"
              style={{
                left: s.x,
                top: s.y,
                transform: `rotate(${s.rot}deg)`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                delay: 1 + i * 0.12,
              }}
            >
              {s.type === "heart" ? (
                <MiniHeart size={s.size} color="#fb7185" />
              ) : (
                <img
                  src="/rose.png"
                  alt=""
                  style={{ width: s.size, height: s.size }}
                  className="object-contain"
                />
              )}
            </motion.div>
          ))}

          {/* Photo Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 px-2">
            {photos.map((photo, i) => (
              <motion.div
                key={photo.id}
                className="relative group"
                initial={{ opacity: 0, y: 30, rotate: photo.rotation }}
                animate={{ opacity: 1, y: 0, rotate: photo.rotation }}
                transition={{
                  duration: 0.6,
                  delay: 0.5 + i * 0.15,
                  type: "spring",
                  stiffness: 120,
                }}
                whileHover={{ scale: 1.03, rotate: 0, zIndex: 10 }}
              >
                <div
                  className="rounded-2xl overflow-hidden shadow-xl bg-white p-2"
                  style={{
                    boxShadow:
                      "0 10px 30px rgba(136,19,55,0.15), 0 4px 10px rgba(0,0,0,0.08)",
                  }}
                >
                  {/* Photo or placeholder */}
                  <div className="rounded-xl overflow-hidden">
                    {!photoErrors.has(photo.id) ? (
                      <img
                        src={`/photos/us${photo.id}.jpg`}
                        alt={`Memory ${photo.id}`}
                        className="w-full aspect-[4/5] object-cover"
                        onError={() => handlePhotoError(photo.id)}
                      />
                    ) : (
                      <div
                        className={`w-full aspect-[4/5] bg-gradient-to-br ${photo.gradient} 
                          flex flex-col items-center justify-center gap-2`}
                      >
                        <MiniHeart size={32} color="rgba(255,255,255,0.6)" />
                        <span className="text-white/60 text-xs font-medium">
                          Photo {photo.id}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Small corner decoration */}
                <motion.div
                  className="absolute -top-2 -right-2 z-10"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.2 + i * 0.1 }}
                >
                  <MiniHeart size={18} color="#fb7185" />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom message */}
        <motion.p
          className="font-cursive text-2xl sm:text-3xl md:text-4xl mt-12 text-center"
          style={{ color: "#9f1239" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
        >
          I love you so much!
        </motion.p>

        {/* Decorative bottom hearts */}
        <motion.div
          className="flex items-center gap-3 mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.3 }}
        >
          {[16, 22, 28, 22, 16].map((size, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -5, 0] }}
              transition={{
                duration: 1.5,
                delay: i * 0.15,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <MiniHeart size={size} color={i === 2 ? "#e11d48" : "#fb7185"} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
