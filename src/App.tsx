import React, { useEffect, useRef, useState } from "react";
import { Music, VolumeX, Flame, ArrowUp, Globe } from "lucide-react";
import { CelebrationCanvas, CelebrationCanvasHandle } from "./components/CelebrationCanvas";
import { ComicShowcase } from "./components/ComicShowcase";
import { MemoryCollage } from "./components/MemoryCollage";
import { FamilyDanceFloor } from "./components/FamilyDanceFloor";
import { BiText } from "./components/BiText";
import { musicPlayer } from "./utils/music";
import { Language, useLanguage } from "./context/LanguageContext";

// Crisp inline SVG peanut icon for the fun peanut burst button
function PeanutIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 16 C2 7 12 4 16 10 C20 4 30 7 27 16 C30 25 20 28 16 22 C12 28 2 25 5 16 Z"
        fill="#e5a75b"
        stroke="#5b3413"
        strokeWidth="2.4"
      />
      <ellipse cx="10.5" cy="12" rx="3" ry="1.8" fill="#ffe7b5" opacity="0.65" />
      <ellipse cx="21.5" cy="12" rx="3" ry="1.8" fill="#ffe7b5" opacity="0.65" />
    </svg>
  );
}

export default function App() {
  const { language, setLanguage } = useLanguage();
  const isTelugu = language === "te";
  const canvasRef = useRef<CelebrationCanvasHandle | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const wasMusicOnBeforeTtsRef = useRef(false);
  const userManuallyMutedRef = useRef(false);

  // Attempt celebratory music immediately on entry; if browser blocks autoplay,
  // automatically start on the user's first click/tap anywhere on the screen.
  useEffect(() => {
    let active = true;

    const tryAutoplay = async () => {
      const started = await musicPlayer.start();
      if (active && started) {
        setMusicOn(true);
      }
    };

    tryAutoplay();

    const unlockOnGesture = async () => {
      if (userManuallyMutedRef.current || musicPlayer.getPlaying()) return;
      const started = await musicPlayer.start();
      if (active && started) {
        setMusicOn(true);
      }
    };

    window.addEventListener("pointerdown", unlockOnGesture, { once: true });
    window.addEventListener("keydown", unlockOnGesture, { once: true });

    return () => {
      active = false;
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
      musicPlayer.pause();
    };
  }, []);

  const toggleMusic = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (musicOn) {
      userManuallyMutedRef.current = true;
      musicPlayer.pause();
      setMusicOn(false);
    } else {
      userManuallyMutedRef.current = false;
      const started = await musicPlayer.start();
      setMusicOn(started);
    }
  };

  const handleBeforeTts = () => {
    if (musicPlayer.getPlaying()) {
      wasMusicOnBeforeTtsRef.current = true;
      musicPlayer.pause();
      setMusicOn(false);
    } else {
      wasMusicOnBeforeTtsRef.current = false;
    }
  };

  const handleAfterTts = async () => {
    if (wasMusicOnBeforeTtsRef.current && !userManuallyMutedRef.current) {
      const resumed = await musicPlayer.start();
      setMusicOn(resumed);
    }
    wasMusicOnBeforeTtsRef.current = false;
  };

  const handleFireworks = (e: React.MouseEvent) => {
    e.stopPropagation();
    canvasRef.current?.triggerGrandFinale();
  };

  const handlePeanutRain = (e: React.MouseEvent) => {
    e.stopPropagation();
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvasRef.current?.triggerPeanutBurst(w * 0.5, h * 0.44);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[#f9f5eb]">
      {/* Interactive Fireworks, Confetti Cannons, Glowing Hearts & Cartoon Peanut Canvas */}
      <CelebrationCanvas ref={canvasRef} />

      {/* Top Navigation Bar (Clean 3-zone contract, <= 15% viewport height) */}
      <header className="sticky top-0 z-20 border-b border-[#3c5f94]/55 bg-[#1b2f50]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[70px] max-w-[1220px] items-center justify-between gap-6 px-5 md:gap-8 md:px-8">
          {/* Zone 1: Brand Title */}
          <a
            href="#celebration"
            className="shrink-0 whitespace-nowrap focus-visible:outline-2"
          >
            <BiText
              te="తాతయ్య 82"
              en="Thatha 82"
              teClassName="font-telugu-display text-lg leading-none text-[#ffd97d] whitespace-nowrap"
              enClassName="text-[10px] leading-none text-[#c9daf0] mt-1 whitespace-nowrap"
            />
          </a>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <a href="#celebration" className="group shrink-0 whitespace-nowrap">
              <BiText
                te="వేడుక"
                en="Celebrate"
                align="center"
                teClassName="text-sm font-semibold leading-none text-[#f9f5eb] group-hover:text-[#ffd97d] transition-colors"
                enClassName="text-[10px] leading-none text-[#b9cde8] mt-1"
              />
            </a>
            <a href="#comic" className="group shrink-0 whitespace-nowrap">
              <BiText
                te="కామిక్"
                en="Comic"
                align="center"
                teClassName="text-sm font-semibold leading-none text-[#f9f5eb] group-hover:text-[#ffd97d] transition-colors"
                enClassName="text-[10px] leading-none text-[#b9cde8] mt-1"
              />
            </a>
            <a href="#memories" className="group shrink-0 whitespace-nowrap">
              <BiText
                te="జ్ఞాపకాలు"
                en="Memories"
                align="center"
                teClassName="text-sm font-semibold leading-none text-[#f9f5eb] group-hover:text-[#ffd97d] transition-colors"
                enClassName="text-[10px] leading-none text-[#b9cde8] mt-1"
              />
            </a>
            <a href="#dance" className="group shrink-0 whitespace-nowrap">
              <BiText
                te="నృత్యం"
                en="Dance"
                align="center"
                teClassName="text-sm font-semibold leading-none text-[#f9f5eb] group-hover:text-[#ffd97d] transition-colors"
                enClassName="text-[10px] leading-none text-[#b9cde8] mt-1"
              />
            </a>
          </nav>

          {/* Zone 3: Language Dropdown + Music Toggle */}
          <div className="flex shrink-0 items-center gap-2.5">
            <label
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#5074ab] bg-[#243f69] px-3 py-1.5 text-[#f9f5eb] transition-colors hover:bg-[#2f4f80]"
              onClick={(e) => e.stopPropagation()}
            >
              <Globe className="h-4 w-4 shrink-0 text-[#ffd97d]" aria-hidden="true" />
              <span className="sr-only">{isTelugu ? "భాష ఎంచుకోండి" : "Select language"}</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                aria-label={isTelugu ? "భాష" : "Language"}
                className="cursor-pointer bg-transparent pr-1 text-xs font-semibold text-[#f9f5eb] focus:outline-none"
              >
                <option value="te" className="bg-[#1f365c] text-[#f9f5eb]">
                  తెలుగు
                </option>
                <option value="en" className="bg-[#1f365c] text-[#f9f5eb]">
                  English
                </option>
              </select>
            </label>

            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicOn ? "Mute celebratory music" : "Play celebratory music"}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 transition-colors whitespace-nowrap cursor-pointer ${
                musicOn
                  ? "bg-[#f6c453] text-[#17263d] hover:bg-[#ffd97d]"
                  : "border border-[#5074ab] bg-[#243f69] text-[#f9f5eb] hover:bg-[#2f4f80]"
              }`}
            >
              {musicOn ? (
                <Music className="h-4 w-4 shrink-0" />
              ) : (
                <VolumeX className="h-4 w-4 shrink-0" />
              )}
              <BiText
                te={musicOn ? "సంగీతం ఆన్" : "సంగీతం ప్లే"}
                en={musicOn ? "Music On" : "Play Music"}
                teClassName={`text-xs font-bold leading-none whitespace-nowrap ${musicOn ? "text-[#17263d]" : "text-[#f9f5eb]"}`}
              />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Celebration Section */}
        <section
          id="celebration"
          className="relative z-10 mx-auto flex min-h-[calc(100vh-70px)] max-w-[1180px] flex-col items-center justify-center px-5 py-14 text-center md:px-8 md:py-20"
        >
          {/* Radiant 82 Emblem */}
          <div className="gentle-bob mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#f6c453]/70 bg-[#25406b]/90 shadow-[0_0_52px_rgba(246,196,83,0.34)] md:h-28 md:w-28">
            <span className="font-en text-4xl font-bold tracking-tight text-[#ffd97d] tabular-nums md:text-5xl">
              82
            </span>
          </div>

          {/* Primary Greeting */}
          <h1
            className={`max-w-4xl text-balance leading-[1.18] text-[#f9f5eb] drop-shadow-[0_6px_22px_rgba(8,18,36,0.45)] ${
              isTelugu
                ? "font-telugu-display text-[clamp(2.25rem,5.4vw,4.2rem)]"
                : "font-en text-[clamp(2.2rem,5vw,3.9rem)] font-bold tracking-tight"
            }`}
          >
            {isTelugu
              ? "తాతయ్యకు 82వ పుట్టినరోజు శుభాకాంక్షలు!"
              : "Happy 82nd Birthday, Dear Thatha!"}
          </h1>

          <div className="mt-6 max-w-2xl">
            <BiText
              te="మన ఇంటి వెలుగు, మనందరి సూపర్ హీరో, వేరుశనగల ప్రియుడికి హృదయపూర్వక వందనాలు మరియు అనంతమైన ప్రేమ."
              en="Heartfelt gratitude and endless love to the light of our home, our superhero legend, and biggest peanut lover."
              align="center"
              teClassName="text-base md:text-lg leading-relaxed text-[#e6eef9]"
              enClassName="text-xs md:text-[13px] text-[#b9cde8] mt-1.5"
            />
          </div>

          {/* Interactive Celebration Buttons */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleFireworks}
              className="inline-flex min-h-[54px] items-center gap-3 rounded-xl bg-[#f6c453] px-6 py-3 text-[#17263d] shadow-[0_10px_28px_rgba(246,196,83,0.3)] transition-all hover:bg-[#ffd97d] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Flame className="h-5 w-5 shrink-0" />
              <BiText
                te="బాణాసంచా పేల్చండి"
                en="Launch Fireworks"
                teClassName="text-sm font-bold leading-none text-[#17263d]"
                enClassName="text-[10px] font-semibold leading-none text-[#17263d]/80 mt-0.5"
              />
            </button>

            <button
              type="button"
              onClick={handlePeanutRain}
              className="inline-flex min-h-[54px] items-center gap-3 rounded-xl border border-[#f6c453]/55 bg-[#243f69]/90 px-6 py-3 text-[#f9f5eb] shadow-[0_8px_22px_rgba(8,18,36,0.3)] transition-all hover:bg-[#2f4f80] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <PeanutIcon className="h-6 w-6 shrink-0" />
              <BiText
                te="వేరుశనగల వర్షం"
                en="Pop Peanuts!"
                teClassName="text-sm font-semibold leading-none text-[#f9f5eb]"
                enClassName="text-[10px] leading-none text-[#c9daf0] mt-0.5"
              />
            </button>
          </div>

          {/* Quiet Interactive Hint */}
          <div className="mt-7">
            <BiText
              te="స్క్రీన్‌పై ఎక్కడైనా క్లిక్ చేయండి — కాన్ఫెట్టి, మెరిసే హృదయాలు, మరియు అప్పుడప్పుడు వేరుశనగలు వస్తాయి!"
              en="Click anywhere on the screen for confetti bursts, glowing hearts, and surprise cartoon peanuts!"
              align="center"
              teClassName="text-xs text-[#d6e3f5]"
              enClassName="text-[11px] text-[#9eb8db]"
            />
          </div>

          {/* Milestone Strip */}
          <div className="mt-14 grid w-full max-w-[920px] grid-cols-1 gap-6 border-t border-[#3c5f94]/70 pt-8 sm:grid-cols-3">
            <div>
              <p className="font-en text-3xl font-bold text-[#ffd97d] tabular-nums">82</p>
              <BiText
                te="అద్భుతమైన సంవత్సరాలు"
                en="Wonderful Years"
                align="center"
                teClassName="mt-1 text-sm font-semibold text-[#f9f5eb]"
                enClassName="text-[11px] text-[#b9cde8]"
              />
            </div>
            <div>
              <p className="font-en text-3xl font-bold text-[#ffd97d] tabular-nums">∞</p>
              <BiText
                te="అనంతమైన ప్రేమ, జ్ఞానం"
                en="Endless Love & Wisdom"
                align="center"
                teClassName="mt-1 text-sm font-semibold text-[#f9f5eb]"
                enClassName="text-[11px] text-[#b9cde8]"
              />
            </div>
            <div>
              <p className="font-en text-3xl font-bold text-[#ff8fab]">♥</p>
              <BiText
                te="మనందరి ప్రియమైన తాతయ్య"
                en="Everyone's Favorite Legend"
                align="center"
                teClassName="mt-1 text-sm font-semibold text-[#f9f5eb]"
                enClassName="text-[11px] text-[#b9cde8]"
              />
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="mx-auto max-w-[1220px] border-t border-[#3c5f94]/50" />

        {/* Comic Image + Telugu Text-to-Speech Section */}
        <ComicShowcase
          onBeforeSpeak={handleBeforeTts}
          onAfterSpeak={handleAfterTts}
        />

        {/* Divider */}
        <div className="mx-auto max-w-[1220px] border-t border-[#3c5f94]/50" />

        {/* Photo Memory Collage Section */}
        <MemoryCollage />

        {/* Divider */}
        <div className="mx-auto max-w-[1220px] border-t border-[#3c5f94]/50" />

        {/* Animated Family Dance Floor Finale at the very bottom */}
        <FamilyDanceFloor />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#3c5f94]/60 bg-[#172945]/85 py-10">
        <div className="mx-auto flex max-w-[1220px] flex-col items-center justify-between gap-5 px-5 text-center sm:flex-row sm:text-left md:px-8">
          <BiText
            te="తాతయ్య 82వ పుట్టినరోజు సందర్భంగా ప్రేమతో రూపొందించబడింది."
            en="Crafted with love in honor of Thatha's 82nd birthday."
            teClassName="text-sm font-semibold text-[#f9f5eb]"
            enClassName="text-xs text-[#b9cde8]"
          />

          <a
            href="#celebration"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#4b72ab] bg-[#233c63] px-4 py-2 text-[#ffd97d] transition-colors hover:bg-[#2e4d7d] whitespace-nowrap"
          >
            <ArrowUp className="h-4 w-4 shrink-0" />
            <BiText
              te="పైకి వెళ్ళండి"
              en="Back to Top"
              teClassName="text-xs font-semibold leading-none text-[#f9f5eb]"
              enClassName="text-[10px] leading-none text-[#c9daf0]"
            />
          </a>
        </div>
      </footer>
    </div>
  );
}
