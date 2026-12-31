import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { musicPlayer } from "../utils/music";
import { useLanguage } from "../context/LanguageContext";

export interface CelebrationCanvasHandle {
  triggerGrandFinale: () => void;
  triggerPeanutBurst: (x?: number, y?: number) => void;
  triggerConfettiBurst: (x: number, y: number) => void;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  wobble: number;
  wobbleSpeed: number;
  alpha: number;
  decay: number;
}

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  drift: number;
  phase: number;
}

interface PeanutParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  scale: number;
  alpha: number;
  life: number;
  maxLife: number;
  variant: "shell" | "shelled" | "happy";
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

interface PeanutToast {
  id: number;
  x: number;
  y: number;
}

const CONFETTI_COLORS = [
  "#ffd166",
  "#f6c453",
  "#ff8fab",
  "#7bdff2",
  "#f9f5eb",
  "#b892ff",
  "#ff9f68",
  "#7ae582",
];

const FIREWORK_COLORS = [
  "#ffd97d",
  "#ff9ebb",
  "#80edff",
  "#ffe8a3",
  "#d0b3ff",
  "#ffaf7a",
];

const HEART_COLORS = ["#ff8fab", "#ffb3c6", "#ffd166", "#ff7597", "#ffe5ec"];

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 1.1;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.55;
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(-s * 1.35, -s * 0.35, -s * 0.75, -s * 1.45, 0, -s * 0.55);
  ctx.bezierCurveTo(s * 0.75, -s * 1.45, s * 1.35, -s * 0.35, 0, s * 0.65);
  ctx.fill();
  ctx.restore();
}

function drawCartoonPeanut(ctx: CanvasRenderingContext2D, p: PeanutParticle) {
  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(p.scale, p.scale);

  if (p.variant === "shell" || p.variant === "happy") {
    // Classic double-lobed roasted cartoon peanut shell
    ctx.fillStyle = "#d99b52";
    ctx.strokeStyle = "#5b3413";
    ctx.lineWidth = 2.6;

    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.bezierCurveTo(-24, -15, -6, -18, 0, -9);
    ctx.bezierCurveTo(6, -18, 24, -15, 18, -2);
    ctx.bezierCurveTo(24, 11, 6, 17, 0, 8);
    ctx.bezierCurveTo(-6, 17, -24, 11, -18, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle warm shell highlight
    ctx.fillStyle = "rgba(255, 232, 184, 0.36)";
    ctx.beginPath();
    ctx.ellipse(-8, -6, 6, 3.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -6, 5.5, 3, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Criss-cross shell texture lines
    ctx.strokeStyle = "rgba(116, 66, 22, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.lineTo(-4, 1);
    ctx.moveTo(4, 1);
    ctx.lineTo(14, 1);
    ctx.moveTo(-10, -5);
    ctx.lineTo(-10, 6);
    ctx.moveTo(10, -5);
    ctx.lineTo(10, 6);
    ctx.stroke();

    if (p.variant === "happy") {
      // Cute joyful face honoring Thatha's love for peanuts!
      ctx.fillStyle = "#3a1f09";
      ctx.beginPath();
      ctx.arc(-8, -2, 2.2, 0, Math.PI * 2);
      ctx.arc(8, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Tiny rosy cheeks
      ctx.fillStyle = "rgba(255, 128, 152, 0.65)";
      ctx.beginPath();
      ctx.ellipse(-12, 2, 2.6, 1.5, 0, 0, Math.PI * 2);
      ctx.ellipse(12, 2, 2.6, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Happy smile
      ctx.strokeStyle = "#3a1f09";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 1, 3.8, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else {
    // Shelled golden roasted peanut kernel
    ctx.fillStyle = "#f2c374";
    ctx.strokeStyle = "#7a4718";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 248, 220, 0.55)";
    ctx.beginPath();
    ctx.ellipse(-3, -3, 5, 2.2, -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(130, 74, 24, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-7, 1.5);
    ctx.quadraticCurveTo(0, -1, 7, 1.5);
    ctx.stroke();
  }

  ctx.restore();
}

export const CelebrationCanvas = React.forwardRef<CelebrationCanvasHandle>(
  function CelebrationCanvas(_props, ref) {
    const { language } = useLanguage();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const tapCountRef = useRef(0);
    const lastPeanutTapRef = useRef(0);
    const [peanutToasts, setPeanutToasts] = useState<PeanutToast[]>([]);
    const toastIdRef = useRef(0);

    const stateRef = useRef<{
      rockets: FireworkRocket[];
      sparks: Spark[];
      confetti: ConfettiPiece[];
      hearts: HeartParticle[];
      peanuts: PeanutParticle[];
      stars: Star[];
      width: number;
      height: number;
      lastTrailTime: number;
    }>({
      rockets: [],
      sparks: [],
      confetti: [],
      hearts: [],
      peanuts: [],
      stars: [],
      width: 1200,
      height: 800,
      lastTrailTime: 0,
    });

    const spawnFirework = (customX?: number) => {
      const s = stateRef.current;
      const x = customX ?? s.width * (0.12 + Math.random() * 0.76);
      const targetY = s.height * (0.12 + Math.random() * 0.34);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      s.rockets.push({
        x,
        y: s.height + 10,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(8.5 + Math.random() * 3.8),
        targetY,
        color,
        trail: [],
      });
    };

    const explodeFirework = (x: number, y: number, primaryColor: string) => {
      const s = stateRef.current;
      const count = 46 + Math.floor(Math.random() * 24);
      const secondaryColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.6 + Math.random() * 4.8;
        s.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: i % 3 === 0 ? secondaryColor : primaryColor,
          size: 1.8 + Math.random() * 2.4,
        });
      }
      // Bright warm inner core sparks
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 1.9;
        s.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.018 + Math.random() * 0.01,
          color: "#fff8e1",
          size: 2.2 + Math.random() * 1.6,
        });
      }
    };

    const spawnConfettiCannon = (side: "left" | "right", count = 58) => {
      const s = stateRef.current;
      const originX = side === "left" ? -10 : s.width + 10;
      const originY = s.height * (0.68 + Math.random() * 0.18);

      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.35) * 0.9;
        const speed = 9 + Math.random() * 13;
        const vx = (side === "left" ? 1 : -1) * Math.cos(spread) * speed * (0.7 + Math.random() * 0.45);
        const vy = -Math.abs(Math.sin(0.55 + Math.random() * 0.72) * speed) - 2.5;
        s.confetti.push({
          x: originX,
          y: originY,
          vx,
          vy,
          w: 7 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.24,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.07 + Math.random() * 0.1,
          alpha: 1,
          decay: 0.0028 + Math.random() * 0.0032,
        });
      }
    };

    const spawnConfettiBurst = (x: number, y: number, count = 6) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.4 + Math.random() * 5.2;
        s.confetti.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          w: 5 + Math.random() * 5,
          h: 3 + Math.random() * 3.5,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.08 + Math.random() * 0.1,
          alpha: 0.95,
          decay: 0.011 + Math.random() * 0.007,
        });
      }
    };

    const spawnHeartBurst = (x: number, y: number, count = 2) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 0.8 + Math.random() * 1.6;
        s.hearts.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.9,
          size: 8 + Math.random() * 6,
          alpha: 0.9,
          decay: 0.014 + Math.random() * 0.008,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          drift: 0.4 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const spawnPeanutBurst = (customX?: number, customY?: number) => {
      const s = stateRef.current;
      const x = customX ?? s.width * (0.25 + Math.random() * 0.5);
      const y = customY ?? s.height * (0.35 + Math.random() * 0.35);
      const count = 3 + Math.floor(Math.random() * 2);
      const variants: PeanutParticle["variant"][] = ["shell", "happy", "shelled"];

      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 3.2 + Math.random() * 4.2;
        s.peanuts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          rotation: (Math.random() - 0.5) * 0.6,
          rotationSpeed: (Math.random() - 0.5) * 0.12,
          scale: 0.72 + Math.random() * 0.3,
          alpha: 1,
          life: 0,
          maxLife: 85 + Math.random() * 30,
          variant: variants[i % variants.length],
        });
      }

      musicPlayer.playPeanutPop();

      const id = ++toastIdRef.current;
      const clampedX = Math.max(90, Math.min(s.width - 90, x));
      const clampedY = Math.max(90, Math.min(s.height - 90, y));
      setPeanutToasts([{ id, x: clampedX, y: clampedY }]);
      window.setTimeout(() => {
        setPeanutToasts((prev) => prev.filter((item) => item.id !== id));
      }, 1300);
    };

    const launchGrandFinale = () => {
      const s = stateRef.current;
      spawnConfettiCannon("left", 56);
      spawnConfettiCannon("right", 56);
      spawnFirework(s.width * 0.22);
      window.setTimeout(() => spawnFirework(s.width * 0.76), 280);
      window.setTimeout(() => spawnFirework(s.width * 0.5), 580);
      window.setTimeout(() => {
        spawnConfettiCannon("left", 42);
        spawnConfettiCannon("right", 42);
        spawnFirework(s.width * 0.34);
      }, 1100);
      window.setTimeout(() => spawnFirework(s.width * 0.66), 1480);
    };

    useImperativeHandle(ref, () => ({
      triggerGrandFinale: launchGrandFinale,
      triggerPeanutBurst: spawnPeanutBurst,
      triggerConfettiBurst: (x: number, y: number) => {
        spawnConfettiBurst(x, y, 10);
        spawnHeartBurst(x, y, 3);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        stateRef.current.width = w;
        stateRef.current.height = h;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Build subtle ambient sky stars
        const stars: Star[] = [];
        const starCount = Math.min(72, Math.floor((w * h) / 19000));
        for (let i = 0; i < starCount; i++) {
          stars.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.78,
            r: 0.7 + Math.random() * 1.5,
            phase: Math.random() * Math.PI * 2,
            speed: 0.012 + Math.random() * 0.025,
            color: i % 4 === 0 ? "#ffe3a3" : "#e8f1ff",
          });
        }
        stateRef.current.stars = stars;
      };

      resize();
      window.addEventListener("resize", resize);

      // Opening grand fireworks & confetti cannons
      if (!prefersReduced) {
        launchGrandFinale();
      }

      // Gentle ambient celebration fireworks every few seconds
      const ambientTimer = window.setInterval(() => {
        if (prefersReduced || document.hidden) return;
        if (Math.random() < 0.72) {
          spawnFirework();
        }
      }, 3600);

      const handleClick = (e: MouseEvent) => {
        const x = e.clientX;
        const y = e.clientY;
        tapCountRef.current += 1;

        spawnConfettiBurst(x, y, 6);
        spawnHeartBurst(x, y, 2);

        // Occasionally pop out a small burst of cartoon peanuts on tap
        const tapsSincePeanut = tapCountRef.current - lastPeanutTapRef.current;
        const shouldPopPeanuts =
          tapsSincePeanut >= 8 || (tapsSincePeanut >= 5 && Math.random() < 0.25);
        if (shouldPopPeanuts) {
          lastPeanutTapRef.current = tapCountRef.current;
          spawnPeanutBurst(x, y);
        }
      };

      const handlePointerMove = (e: PointerEvent) => {
        if (prefersReduced) return;
        const now = performance.now();
        if (now - stateRef.current.lastTrailTime < 140) return;
        stateRef.current.lastTrailTime = now;

        if (stateRef.current.hearts.length < 24) {
          stateRef.current.hearts.push({
            x: e.clientX + (Math.random() - 0.5) * 10,
            y: e.clientY + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -0.65 - Math.random() * 0.7,
            size: 6 + Math.random() * 5,
            alpha: 0.7,
            decay: 0.018 + Math.random() * 0.012,
            color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
            drift: 0.3 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2,
          });
        }
      };

      window.addEventListener("click", handleClick);
      window.addEventListener("pointermove", handlePointerMove, { passive: true });

      let rafId = 0;
      const tick = () => {
        const s = stateRef.current;
        ctx.clearRect(0, 0, s.width, s.height);

        // Ambient twinkling stars
        for (let i = 0; i < s.stars.length; i++) {
          const st = s.stars[i];
          st.phase += st.speed;
          const alpha = 0.22 + (Math.sin(st.phase) * 0.5 + 0.5) * 0.58;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = st.color;
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Firework rockets
        for (let i = s.rockets.length - 1; i >= 0; i--) {
          const r = s.rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.085;

          // Draw comet tail
          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            ctx.save();
            ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.65;
            ctx.fillStyle = r.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.5 + (t / r.trail.length) * 1.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          if (r.y <= r.targetY || r.vy >= -0.5) {
            explodeFirework(r.x, r.y, r.color);
            s.rockets.splice(i, 1);
          }
        }

        // Firework sparks
        for (let i = s.sparks.length - 1; i >= 0; i--) {
          const sp = s.sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.985;
          sp.vy *= 0.985;
          sp.vy += 0.048;
          sp.alpha -= sp.decay;

          if (sp.alpha <= 0) {
            s.sparks.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = sp.alpha;
          ctx.fillStyle = sp.color;
          ctx.shadowColor = sp.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Confetti pieces
        for (let i = s.confetti.length - 1; i >= 0; i--) {
          const c = s.confetti[i];
          c.x += c.vx + Math.sin(c.wobble) * 0.7;
          c.y += c.vy;
          c.vx *= 0.988;
          c.vy += 0.145;
          if (c.vy > 4.2) c.vy = 4.2;
          c.rotation += c.rotationSpeed;
          c.wobble += c.wobbleSpeed;
          c.alpha -= c.decay;

          if (c.alpha <= 0 || c.y > s.height + 30) {
            s.confetti.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = c.alpha;
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rotation);
          ctx.scale(Math.cos(c.wobble), 1);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }

        // Glowing floating hearts
        for (let i = s.hearts.length - 1; i >= 0; i--) {
          const h = s.hearts[i];
          h.phase += 0.06;
          h.x += h.vx + Math.sin(h.phase) * h.drift * 0.3;
          h.y += h.vy;
          h.alpha -= h.decay;

          if (h.alpha <= 0) {
            s.hearts.splice(i, 1);
            continue;
          }

          drawHeart(ctx, h.x, h.y, h.size, h.color, h.alpha);
        }

        // Whimsical cartoon peanuts
        for (let i = s.peanuts.length - 1; i >= 0; i--) {
          const p = s.peanuts[i];
          p.life += 1;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy += 0.22;
          p.rotation += p.rotationSpeed;
          if (p.life > p.maxLife * 0.65) {
            p.alpha = Math.max(0, 1 - (p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
          }

          if (p.life >= p.maxLife || p.y > s.height + 60) {
            s.peanuts.splice(i, 1);
            continue;
          }

          drawCartoonPeanut(ctx, p);
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);

      return () => {
        window.removeEventListener("resize", resize);
        window.removeEventListener("click", handleClick);
        window.removeEventListener("pointermove", handlePointerMove);
        window.clearInterval(ambientTimer);
        window.cancelAnimationFrame(rafId);
      };
    }, []);

    return (
      <>
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-30 h-full w-full"
          aria-hidden="true"
        />
        {/* Floating pop callouts whenever cartoon peanuts burst */}
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
          {peanutToasts.map((toast) => (
            <div
              key={toast.id}
              className="pop-toast absolute select-none rounded-xl border border-[#f6c453]/60 bg-[#233c63]/92 px-3.5 py-2 text-center shadow-lg"
              style={{ left: `${toast.x}px`, top: `${toast.y}px` }}
            >
              <div
                className={
                  language === "te"
                    ? "font-telugu-display text-base text-[#ffd97d] whitespace-nowrap"
                    : "font-en text-sm font-bold text-[#ffd97d] whitespace-nowrap"
                }
              >
                {language === "te" ? "ఆహా! వేరుశనగలు!" : "Ah! Peanuts!"}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  },
);
