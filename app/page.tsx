"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import Landing from "./components/Landing";
import ReadyStage from "./components/ReadyStage";
import WordleGame from "./components/WordleGame";
import Celebration from "./components/Celebration";

type Stage = "landing" | "ready" | "wordle" | "celebration";

export default function Home() {
  const [stage, setStage] = useState<Stage>("landing");

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFF8F0" }}>
      <AnimatePresence mode="wait">
        {stage === "landing" && (
          <Landing key="landing" onNext={() => setStage("ready")} />
        )}
        {stage === "ready" && (
          <ReadyStage key="ready" onNext={() => setStage("wordle")} />
        )}
        {stage === "wordle" && (
          <WordleGame key="wordle" onYes={() => setStage("celebration")} />
        )}
        {stage === "celebration" && <Celebration key="celebration" />}
      </AnimatePresence>
    </div>
  );
}
