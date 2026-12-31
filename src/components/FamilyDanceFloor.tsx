import React, { useEffect, useState } from "react";
import { Pause, Play, Music2 } from "lucide-react";
import { BiText } from "./BiText";
import { useLanguage } from "../context/LanguageContext";

type DanceSpeed = "party" | "chill" | "paused";

const DANCE_FRAMES = [
  "/src/assets/images/family_fresh_1_1798655327905.jpg",
  "/src/assets/images/family_fresh_2_1798655328820.jpg",
  "/src/assets/images/family_fresh_3_1798655330475.jpg",
  "/src/assets/images/family_fresh_4_1798655331767.jpg",
  "/src/assets/images/family_fresh_5_1798655333648.jpg",
  "/src/assets/images/family_fresh_6_1798655341056.jpg",
];

const INTERVAL_MS: Record<DanceSpeed, number> = {
  party: 300,
  chill: 560,
  paused: 0,
};

const SPOTLIGHT_GRADIENTS = [
  "radial-gradient(circle at 20% 20%, rgba(255,217,125,0.42), transparent 44%), radial-gradient(circle at 76% 24%, rgba(128,237,255,0.34), transparent 42%)",
  "radial-gradient(circle at 36% 18%, rgba(255,143,171,0.4), transparent 44%), radial-gradient(circle at 84% 20%, rgba(255,217,125,0.38), transparent 42%)",
  "radial-gradient(circle at 52% 22%, rgba(128,237,255,0.38), transparent 44%), radial-gradient(circle at 18% 24%, rgba(255,143,171,0.35), transparent 42%)",
  "radial-gradient(circle at 68% 18%, rgba(255,217,125,0.42), transparent 44%), radial-gradient(circle at 30% 22%, rgba(208,179,255,0.36), transparent 42%)",
  "radial-gradient(circle at 28% 20%, rgba(255,143,171,0.42), transparent 44%), radial-gradient(circle at 74% 20%, rgba(255,217,125,0.36), transparent 42%)",
  "radial-gradient(circle at 46% 18%, rgba(208,179,255,0.38), transparent 44%), radial-gradient(circle at 86% 24%, rgba(128,237,255,0.34), transparent 42%)",
];

const FLOATING_NOTES = [
  { glyph: "♪", left: "10%", delay: "0s", dur: "4.2s", color: "#ffd97d" },
  { glyph: "♫", left: "24%", delay: "1.1s", dur: "4.8s", color: "#ff8fab" },
  { glyph: "♪", left: "44%", delay: "0.5s", dur: "4.5s", color: "#80edff" },
  { glyph: "♫", left: "63%", delay: "1.8s", dur: "5.0s", color: "#ffd97d" },
  { glyph: "♪", left: "80%", delay: "0.9s", dur: "4.3s", color: "#ff8fab" },
  { glyph: "♫", left: "92%", delay: "2.2s", dur: "4.6s", color: "#d0b3ff" },
];

export function FamilyDanceFloor() {
  const { language } = useLanguage();
  const isTelugu = language === "te";
  const [frame, setFrame] = useState(0);
  const [speed, setSpeed] = useState<DanceSpeed>("party");
  const [imgError, setImgError] = useState(false);

  // Preload all 6 animation frames so switching is instant and flicker-free
  useEffect(() => {
    DANCE_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    if (speed === "paused") return;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ms = INTERVAL_MS[speed];
    const timer = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % DANCE_FRAMES.length);
    }, ms);

    return () => window.clearInterval(timer);
  }, [speed]);

  const isDancing = speed !== "paused";

  return (
    <section
      id="dance"
      className="relative z-10 mx-auto w-full max-w-[1220px] px-5 pt-16 pb-12 md:px-8 md:pt-20 md:pb-14"
    >
      {/* Header + Dance Beat Controls */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <BiText
            te="కుటుంబంతో కలిసి ఆనందపు నృత్యం!"
            en="Let's Dance Together!"
            teClassName="font-telugu-display text-3xl md:text-[2.3rem] text-[#f9f5eb] text-balance"
          />
          <BiText
            te="తాతయ్య 82వ పుట్టినరోజు వేడుకలో మనందరి ఉత్సాహభరిత నృత్యం."
            en="Celebrating Thatha's 82nd birthday with everyone on the dance floor."
            teClassName="mt-2 text-sm text-[#c9daf0]"
          />
        </div>

        {/* Speed Selector */}
        <div
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#3c5f94]/80 bg-[#203659]/90 p-1 sm:self-auto"
          role="group"
          aria-label={isTelugu ? "నృత్య వేగం" : "Dance speed"}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setSpeed("party")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              speed === "party"
                ? "bg-[#f6c453] text-[#17263d]"
                : "text-[#dce7f7] hover:bg-[#2a4775]"
            }`}
          >
            <Music2 className="h-3.5 w-3.5 shrink-0" />
            <BiText te="ఉత్సాహం" en="Fast" inline />
          </button>

          <button
            type="button"
            onClick={() => setSpeed("chill")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              speed === "chill"
                ? "bg-[#f6c453] text-[#17263d]"
                : "text-[#dce7f7] hover:bg-[#2a4775]"
            }`}
          >
            <Play className="h-3.5 w-3.5 shrink-0" />
            <BiText te="నెమ్మదిగా" en="Chill" inline />
          </button>

          <button
            type="button"
            onClick={() => setSpeed("paused")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              speed === "paused"
                ? "bg-[#ff8fab] text-[#17263d]"
                : "text-[#dce7f7] hover:bg-[#2a4775]"
            }`}
          >
            <Pause className="h-3.5 w-3.5 shrink-0" />
            <BiText te="ఆపండి" en="Pause" inline />
          </button>
        </div>
      </div>

      {/* Animated 6-Frame Dance Stage */}
      <div className="relative overflow-hidden rounded-2xl border border-[#f6c453]/35 bg-[#162845] p-2.5 shadow-[0_20px_54px_rgba(8,18,36,0.5)]">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#182e52]">
          {!imgError ? (
            <div
              className={`relative h-full w-full ${
                isDancing
                  ? speed === "party"
                    ? "dance-groove-fast"
                    : "dance-groove-chill"
                  : ""
              }`}
            >
              {DANCE_FRAMES.map((src, idx) => (
                <img
                  key={src}
                  src={src}
                  alt={
                    isTelugu
                      ? "తాతయ్య కుటుంబ సభ్యులందరూ కలిసి ఆనందంగా నృత్యం చేస్తున్న చిత్రం"
                      : "Thatha and the entire family joyfully dancing together"
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className={`absolute inset-0 h-full w-full object-cover ${
                    frame === idx ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <BiText
                te="నృత్య చిత్రం లోడ్ కాలేదు"
                en="Dance floor illustration could not be loaded"
                align="center"
                teClassName="text-lg font-bold text-[#ffd97d]"
              />
            </div>
          )}

          {/* Subtle party light sweep overlay synced across all 6 frames */}
          {isDancing && !imgError && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-screen opacity-30 transition-all duration-200"
              style={{
                background: SPOTLIGHT_GRADIENTS[frame % SPOTLIGHT_GRADIENTS.length],
              }}
            />
          )}

          {/* Floating musical notes drifting up during dance */}
          {isDancing && !imgError && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {FLOATING_NOTES.map((note, idx) => (
                <span
                  key={idx}
                  className="music-note-float absolute bottom-6 text-2xl font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)] md:text-3xl"
                  style={{
                    left: note.left,
                    color: note.color,
                    animationDelay: note.delay,
                    animationDuration: speed === "party" ? note.dur : "6.8s",
                  }}
                >
                  {note.glyph}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
