import React, { useEffect, useRef } from 'react';
import {
  BreachVisual,
  ScratchBlock,
  SimulationStepEvent,
  SpriteType,
  StageTheme,
} from '../types/game';

interface PixelStageProps {
  theme: StageTheme;
  targetName: string;
  placedBlocks: (ScratchBlock | null)[];
  activeStep: SimulationStepEvent | null;
  /** 0..1 normalized progress through the current step animation */
  stepProgress: number;
  simStatus: 'idle' | 'running' | 'paused' | 'passed' | 'failed';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: 'pixel' | 'dollar' | 'heart' | 'spark' | 'smoke';
}

const W = 320;
const H = 180;
const BARRIER_X = 152;
const TARGET_X = 252;
const LANE_Y = 122;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export const PixelStage: React.FC<PixelStageProps> = ({
  theme,
  targetName,
  placedBlocks,
  activeStep,
  stepProgress,
  simStatus,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    theme,
    targetName,
    placedBlocks,
    activeStep,
    stepProgress,
    simStatus,
  });

  propsRef.current = {
    theme,
    targetName,
    placedBlocks,
    activeStep,
    stepProgress,
    simStatus,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastBurstKey = '';
    let shakeTime = 0;
    const particles: Particle[] = [];

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spawnParticles = (
      x: number,
      y: number,
      kind: Particle['kind'],
      colors: string[],
      count: number
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = kind === 'smoke' ? 12 + Math.random() * 14 : 24 + Math.random() * 44;
        particles.push({
          x,
          y,
          vx: kind === 'smoke' ? (Math.random() - 0.5) * 16 : Math.cos(angle) * speed,
          vy:
            kind === 'smoke'
              ? -16 - Math.random() * 18
              : kind === 'dollar'
                ? -34 - Math.random() * 32
                : Math.sin(angle) * speed - 12,
          life: 0,
          maxLife: kind === 'dollar' ? 1.4 : 0.75 + Math.random() * 0.4,
          color: colors[i % colors.length],
          size: kind === 'smoke' ? 4 : kind === 'pixel' ? 3 : 2,
          kind,
        });
      }
    };

    const drawRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawBackdrop = (t: StageTheme, time: number) => {
      if (t === 'watchtower') {
        // Cozy pixel lobby office
        drawRect(0, 0, W, 86, '#283652'); // Back wall
        drawRect(0, 82, W, 6, '#3B4D70'); // Wainscoting trim
        // Sunlit window with blue sky & clouds
        drawRect(22, 16, 56, 42, '#1A2438');
        drawRect(25, 19, 50, 36, '#7DD3FC');
        drawRect(30 + Math.sin(time * 0.4) * 3, 25, 16, 6, '#F0F9FF');
        drawRect(54, 34, 14, 5, '#E0F2FE');
        drawRect(49, 19, 2, 36, '#1A2438');
        drawRect(25, 36, 50, 2, '#1A2438');

        // Framed Security Poster on wall
        drawRect(102, 22, 30, 34, '#D97706');
        drawRect(105, 25, 24, 28, '#FEF3C7');
        drawRect(113, 30, 8, 10, '#1D4ED8');
        drawRect(115, 32, 4, 5, '#60A5FA');
        drawRect(109, 44, 16, 2, '#64748B');
        drawRect(109, 48, 12, 2, '#94A3B8');

        // Potted pixel fern
        drawRect(202, 62, 14, 14, '#B45309');
        drawRect(200, 60, 18, 4, '#D97706');
        drawRect(204, 48, 10, 12, '#15803D');
        drawRect(200, 52, 6, 6, '#22C55E');
        drawRect(212, 50, 6, 8, '#22C55E');
        drawRect(206, 44, 6, 6, '#4ADE80');

        // Checkered lobby floor
        drawRect(0, 88, W, H - 88, '#1E293B');
        for (let gy = 88; gy < H; gy += 16) {
          for (let gx = 0; gx < W; gx += 16) {
            const alt = ((gx / 16) + (gy / 16)) % 2 === 0;
            drawRect(gx, gy, 16, 16, alt ? '#334155' : '#293548');
          }
        }
        // Carpet runner lane
        drawRect(0, 108, W, 34, '#1E3A5F');
        drawRect(0, 108, W, 2, '#60A5FA');
        drawRect(0, 140, W, 2, '#60A5FA');
      } else if (t === 'gatehouse') {
        // Sky & twilight clouds
        drawRect(0, 0, W, 74, '#334E73');
        drawRect(0, 54, W, 20, '#46658F');
        // Castle crenellations
        drawRect(0, 48, W, 42, '#64748B');
        for (let cx = 0; cx < W; cx += 24) {
          drawRect(cx, 38, 14, 12, '#64748B');
          drawRect(cx, 38, 14, 3, '#94A3B8');
        }
        // Wall bricks
        for (let bx = 8; bx < W; bx += 32) {
          drawRect(bx, 58, 12, 6, '#475569');
          drawRect(bx + 14, 70, 12, 6, '#475569');
        }
        // Flickering amber torches
        const flicker = Math.sin(time * 12) > 0 ? '#FBBF24' : '#F59E0B';
        [52, 198].forEach((tx) => {
          drawRect(tx, 62, 4, 12, '#78350F');
          drawRect(tx - 1, 56, 6, 6, '#EA580C');
          drawRect(tx, 54, 4, 5, flicker);
        });
        // Cobblestone road
        drawRect(0, 88, W, H - 88, '#475569');
        drawRect(0, 104, W, 40, '#334155');
        for (let rx = 6; rx < W; rx += 22) {
          drawRect(rx, 110, 12, 4, '#475569');
          drawRect(rx + 8, 130, 12, 4, '#475569');
        }
        // Grassy edge at bottom
        drawRect(0, 152, W, 28, '#166534');
        drawRect(0, 152, W, 4, '#22C55E');
      } else if (t === 'blueprint') {
        // Architectural blueprint / town canal bridge
        drawRect(0, 0, W, 86, '#0F2942');
        // Subtle blueprint grid lines
        ctx.fillStyle = 'rgba(125, 211, 252, 0.12)';
        for (let gx = 0; gx < W; gx += 16) ctx.fillRect(gx, 0, 1, 86);
        for (let gy = 0; gy < 86; gy += 16) ctx.fillRect(0, gy, W, 1);

        // Zone banners painted as pixel signs on wall
        drawRect(16, 18, 80, 18, '#1E3A5F');
        drawRect(18, 20, 76, 14, '#0EA5E9');
        drawRect(120, 18, 72, 18, '#1E3A5F');
        drawRect(122, 20, 68, 14, '#F59E0B');
        drawRect(216, 18, 86, 18, '#1E3A5F');
        drawRect(218, 20, 82, 14, '#10B981');

        // Ground & canal moat in the center
        drawRect(0, 86, W, H - 86, '#1E293B');
        // Water moat underneath bridge
        drawRect(122, 86, 70, H - 86, '#0284C7');
        const waveShift = Math.floor(time * 8) % 12;
        for (let wy = 92; wy < H; wy += 14) {
          drawRect(128 + waveShift, wy, 16, 2, '#7DD3FC');
          drawRect(160 - waveShift / 2, wy + 6, 14, 2, '#38BDF8');
        }
        // Stone & circuit bridge crossing canal
        drawRect(0, 106, W, 38, '#334155');
        drawRect(0, 104, W, 4, '#94A3B8');
        drawRect(0, 144, W, 4, '#64748B');
        drawRect(120, 106, 74, 38, '#1E3A8A');
        drawRect(120, 104, 74, 4, '#60A5FA');
        drawRect(120, 144, 74, 4, '#60A5FA');
      } else if (t === 'soc_command') {
        // SOC Command Operations Center
        drawRect(0, 0, W, 88, '#111827');
        drawRect(0, 84, W, 4, '#374151');

        // Three glowing SOC monitoring screens along back wall
        [24, 114, 204].forEach((mx, idx) => {
          drawRect(mx, 14, 74, 48, '#1F2937');
          drawRect(mx + 3, 17, 68, 42, '#0B132B');
          // Live scrolling bars
          for (let b = 0; b < 9; b++) {
            const bh = 6 + Math.floor((Math.sin(time * 3 + b * 0.9 + idx * 2) + 1) * 11);
            const barColor =
              idx === 1 && bh > 22 ? '#F59E0B' : idx === 2 ? '#34D399' : '#38BDF8';
            drawRect(mx + 8 + b * 6, 53 - bh, 4, bh, barColor);
          }
          // Screen status LED
          drawRect(mx + 64, 20, 4, 4, Math.sin(time * 5 + idx) > 0 ? '#10B981' : '#065F46');
        });

        // Dark slate operations floor
        drawRect(0, 88, W, H - 88, '#1E293B');
        // Fiber data conduit lane
        drawRect(0, 112, W, 28, '#0F172A');
        drawRect(0, 112, W, 2, '#4F46E5');
        drawRect(0, 138, W, 2, '#4F46E5');
        // Moving data dashes along floor conduit
        const dashOffset = Math.floor(time * 24) % 24;
        for (let dx = -24 + dashOffset; dx < W; dx += 24) {
          drawRect(dx, 125, 10, 2, '#6366F1');
        }
      } else {
        // World 5: Ledger Hall (Executive Governance & Risk Council)
        drawRect(0, 0, W, 88, '#3B2820');
        drawRect(0, 82, W, 6, '#78350F');
        // Warm brick pattern
        for (let by = 12; by < 78; by += 14) {
          for (let bx = (by % 28 === 0 ? 6 : 18); bx < W; bx += 28) {
            drawRect(bx, by, 16, 8, '#4C3328');
          }
        }
        // Pixel Risk-Budget Balance Scale monument
        drawRect(98, 20, 60, 44, '#292524');
        drawRect(101, 23, 54, 38, '#FEF3C7');
        // Golden balance beam
        drawRect(126, 29, 4, 24, '#B45309');
        drawRect(112, 34, 32, 3, '#D97706');
        drawRect(110, 37, 8, 8, '#10B981'); // Budget pan
        drawRect(138, 37, 8, 8, '#DC2626'); // Risk pan
        drawRect(118, 53, 20, 4, '#92400E');

        // Parquet hall floor
        drawRect(0, 88, W, H - 88, '#451A03');
        for (let gx = 0; gx < W; gx += 20) {
          drawRect(gx, 88, 18, H - 88, gx % 40 === 0 ? '#5C2D12' : '#4E240D');
        }
        // Royal red-and-gold runner carpet
        drawRect(0, 108, W, 34, '#7F1D1D');
        drawRect(0, 110, W, 2, '#F59E0B');
        drawRect(0, 138, W, 2, '#F59E0B');
      }
    };

    const drawTargetActor = (
      t: StageTheme,
      time: number,
      isBreached: boolean,
      isHappy: boolean
    ) => {
      const x = TARGET_X;
      const y = LANE_Y;
      const bob = Math.round(Math.sin(time * 4) * 1.5);

      if (t === 'watchtower') {
        // Reception Desk
        drawRect(x - 8, y + 6, 46, 22, '#92400E');
        drawRect(x - 10, y + 4, 50, 5, '#D97706');
        drawRect(x - 4, y + 12, 38, 12, '#78350F');
        // Desk name plate
        drawRect(x + 6, y + 15, 18, 5, '#FEF3C7');

        // Cute 16-bit Pixel Receptionist Bot behind desk!
        const bx = x + 6;
        const by = y - 22 + (isBreached ? Math.round(Math.sin(time * 28) * 2) : bob);
        // Antenna
        drawRect(bx + 8, by - 7, 2, 7, '#94A3B8');
        drawRect(bx + 7, by - 10, 4, 4, isBreached ? '#EF4444' : '#38BDF8');
        // Head
        drawRect(bx, by, 18, 14, '#CBD5E1');
        drawRect(bx + 1, by + 1, 16, 12, '#E2E8F0');
        // Visor screen
        drawRect(bx + 2, by + 3, 14, 8, '#0F172A');
        if (isBreached) {
          // Dizzy X X red panic eyes
          drawRect(bx + 4, by + 5, 3, 3, '#EF4444');
          drawRect(bx + 11, by + 5, 3, 3, '#EF4444');
          drawRect(bx + 7, by + 8, 4, 2, '#FCA5A5');
        } else if (isHappy) {
          // Happy emerald eyes
          drawRect(bx + 4, by + 5, 3, 2, '#4ADE80');
          drawRect(bx + 11, by + 5, 3, 2, '#4ADE80');
          drawRect(bx + 7, by + 8, 4, 2, '#4ADE80');
        } else {
          // Normal blinking cyan visor eyes
          const blink = Math.floor(time * 2.5) % 9 === 0;
          drawRect(bx + 4, by + 5, 3, blink ? 1 : 3, '#38BDF8');
          drawRect(bx + 11, by + 5, 3, blink ? 1 : 3, '#38BDF8');
        }
        // Torso
        drawRect(bx + 2, by + 15, 14, 12, '#3B82F6');
        drawRect(bx + 5, by + 17, 8, 6, '#93C5FD');
      } else if (t === 'gatehouse') {
        // Town Storehouse oak building
        drawRect(x - 6, y - 34, 52, 58, '#78350F');
        drawRect(x - 10, y - 40, 60, 10, '#991B1B');
        drawRect(x - 6, y - 44, 52, 6, '#B91C1C');
        // Heavy arched doorway
        drawRect(x + 6, y - 14, 26, 38, isBreached ? '#450A0A' : '#451A03');
        drawRect(x + 8, y - 12, 22, 34, isBreached ? '#991B1B' : '#92400E');
        drawRect(x + 18, y - 12, 2, 34, '#451A03');
        // Lantern above door
        drawRect(x + 16, y - 24, 6, 6, isBreached ? '#EF4444' : '#FBBF24');
      } else if (t === 'blueprint') {
        // Internal Payroll DB / Vault Server
        drawRect(x - 4, y - 30, 40, 54, '#0F172A');
        drawRect(x - 2, y - 28, 36, 50, '#1E293B');
        for (let r = 0; r < 4; r++) {
          drawRect(x + 2, y - 24 + r * 11, 28, 8, '#334155');
          const led = isBreached
            ? '#EF4444'
            : (Math.floor(time * 4 + r) % 2 === 0 ? '#10B981' : '#38BDF8');
          drawRect(x + 24, y - 22 + r * 11, 4, 4, led);
        }
      } else if (t === 'soc_command') {
        // Auth Gateway & SIEM Rack
        drawRect(x - 4, y - 32, 42, 56, '#1F2937');
        drawRect(x - 2, y - 30, 38, 52, '#111827');
        // Top SIEM Beacon light
        const beaconColor = isBreached
          ? (Math.floor(time * 10) % 2 === 0 ? '#EF4444' : '#FCA5A5')
          : isHappy
            ? '#10B981'
            : '#38BDF8';
        drawRect(x + 12, y - 40, 10, 8, beaconColor);
        drawRect(x + 10, y - 33, 14, 3, '#6B7280');
        // Server blades
        for (let r = 0; r < 4; r++) {
          drawRect(x + 2, y - 25 + r * 11, 30, 7, '#374151');
          drawRect(x + 5, y - 23 + r * 11, 14, 3, isBreached ? '#F87171' : '#6366F1');
          drawRect(x + 26, y - 23 + r * 11, 4, 3, isBreached ? '#EF4444' : '#34D399');
        }
      } else {
        // Grand Treasury Safe (Ledger Hall)
        drawRect(x - 6, y - 28, 44, 52, '#44403C');
        drawRect(x - 3, y - 25, 38, 46, '#57534E');
        drawRect(x + 1, y - 21, 30, 38, '#292524');
        // Gold safe wheel
        const wheelColor = isBreached ? '#EF4444' : '#F59E0B';
        drawRect(x + 11, y - 7, 10, 10, wheelColor);
        drawRect(x + 14, y - 4, 4, 4, '#292524');
        drawRect(x + 8, y - 3, 16, 2, wheelColor);
        drawRect(x + 15, y - 10, 2, 16, wheelColor);
      }
    };

    const drawDefenseBarrier = (
      blocks: (ScratchBlock | null)[],
      time: number,
      shieldFlash: number,
      falsePosFlash: number
    ) => {
      const active = blocks.filter((b): b is ScratchBlock => b !== null);
      if (active.length === 0) {
        // Subtle dashed "unprotected checkpoint" marker on floor
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        for (let dy = 96; dy < 146; dy += 8) {
          ctx.fillRect(BARRIER_X, dy, 2, 4);
        }
        return;
      }

      const hasOverblocker = active.some((b) => b.causesFalsePositive);

      // Draw checkpoint archway pillars
      drawRect(BARRIER_X - 10, 86, 6, 60, '#475569');
      drawRect(BARRIER_X + 10, 86, 6, 60, '#475569');
      drawRect(BARRIER_X - 12, 82, 30, 8, '#334155');

      // Render stacked defense module LEDs on top of archway
      active.forEach((b, idx) => {
        const ledColor = b.causesFalsePositive
          ? '#EF4444'
          : b.category === 'trigger'
            ? '#F59E0B'
            : b.category === 'control'
              ? '#38BDF8'
              : '#10B981';
        drawRect(BARRIER_X - 8 + idx * 8, 84, 5, 4, ledColor);
      });

      if (hasOverblocker) {
        // Heavy iron portcullis blocking everything
        for (let gx = BARRIER_X - 4; gx <= BARRIER_X + 8; gx += 4) {
          drawRect(gx, 90, 2, 54, '#DC2626');
        }
        drawRect(BARRIER_X - 6, 108, 18, 3, '#991B1B');
        drawRect(BARRIER_X - 6, 126, 18, 3, '#991B1B');
      } else {
        // Shimmering smart inspection beam
        const alpha = 0.22 + Math.sin(time * 5) * 0.08 + shieldFlash * 0.5;
        ctx.fillStyle = `rgba(56, 189, 248, ${clamp(alpha, 0.15, 0.85)})`;
        ctx.fillRect(BARRIER_X - 3, 90, 12, 54);
      }

      // Green shield pulse dome on successful block!
      if (shieldFlash > 0.05) {
        const radius = 14 + (1 - shieldFlash) * 18;
        ctx.strokeStyle = `rgba(52, 211, 153, ${shieldFlash})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(BARRIER_X + 3, LANE_Y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Red X barrier flash on false positive!
      if (falsePosFlash > 0.05) {
        ctx.fillStyle = `rgba(239, 68, 68, ${falsePosFlash * 0.85})`;
        drawRect(BARRIER_X - 4, 92, 14, 50, `rgba(239, 68, 68, ${falsePosFlash * 0.7})`);
      }
    };

    const drawEntitySprite = (
      sprite: SpriteType,
      isMalicious: boolean,
      x: number,
      y: number,
      time: number,
      angry = false
    ) => {
      const bob = Math.round(Math.sin(time * 10) * 1.5);
      const sx = Math.round(x);
      const sy = Math.round(y + bob);

      // Soft ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(sx - 8, y + 11, 16, 4);

      if (sprite === 'visitor') {
        // Friendly pixel townsperson
        drawRect(sx - 5, sy - 16, 10, 9, '#FDE68A'); // Head
        drawRect(sx - 6, sy - 18, 12, 4, '#92400E'); // Hair
        drawRect(sx - 3, sy - 13, 2, 2, '#0F172A'); // Left eye
        drawRect(sx + 2, sy - 13, 2, 2, '#0F172A'); // Right eye
        drawRect(sx - 6, sy - 7, 12, 11, '#2563EB'); // Jacket
        const stepLeg = Math.round(Math.sin(time * 14) * 2);
        drawRect(sx - 4, sy + 4, 3, 6 + stepLeg, '#1E293B');
        drawRect(sx + 1, sy + 4, 3, 6 - stepLeg, '#1E293B');

        if (angry) {
          // Angry pixel exclamation bubble!
          drawRect(sx - 6, sy - 31, 14, 10, '#EF4444');
          drawRect(sx - 5, sy - 30, 12, 8, '#FEE2E2');
          drawRect(sx - 1, sy - 29, 2, 4, '#DC2626');
          drawRect(sx - 1, sy - 24, 2, 2, '#DC2626');
        }
      } else if (sprite === 'ai_prompt') {
        // Sneaky crimson-purple Prompt Injection Goblin packet
        drawRect(sx - 10, sy - 12, 20, 16, '#7C3AED');
        drawRect(sx - 8, sy - 10, 16, 12, '#DC2626');
        // Jagged horns
        drawRect(sx - 10, sy - 16, 4, 4, '#F59E0B');
        drawRect(sx + 6, sy - 16, 4, 4, '#F59E0B');
        // Glowing yellow sneaky eyes
        drawRect(sx - 5, sy - 6, 3, 3, '#FEF08A');
        drawRect(sx + 2, sy - 6, 3, 3, '#FEF08A');
        // Jagged mouth
        drawRect(sx - 4, sy - 1, 8, 2, '#0F172A');
      } else if (sprite === 'crate') {
        // Wooden delivery crate with SHA hash seal
        drawRect(sx - 10, sy - 12, 20, 18, '#92400E');
        drawRect(sx - 8, sy - 10, 16, 14, '#D97706');
        drawRect(sx - 8, sy - 4, 16, 2, '#78350F');
        // Hash seal on front
        drawRect(sx - 3, sy - 7, 6, 6, isMalicious ? '#F43F5E' : '#38BDF8');
        // 1-pixel tamper glitch if malicious!
        if (isMalicious && Math.floor(time * 8) % 2 === 0) {
          drawRect(sx + 4, sy - 9, 3, 3, '#E879F9');
        }
      } else if (sprite === 'email') {
        // Envelope sprite
        const bg = isMalicious ? '#FCA5A5' : '#F8FAFC';
        const border = isMalicious ? '#DC2626' : '#3B82F6';
        drawRect(sx - 10, sy - 9, 20, 14, border);
        drawRect(sx - 8, sy - 7, 16, 10, bg);
        drawRect(sx - 6, sy - 5, 12, 2, border);
        drawRect(sx - 2, sy - 3, 4, 2, border);
        if (isMalicious) {
          // Little red warning dot
          drawRect(sx + 6, sy - 12, 5, 5, '#EF4444');
        }
      } else if (sprite === 'usb') {
        // Rogue USB flash drive
        drawRect(sx - 10, sy - 6, 14, 10, '#1E293B');
        drawRect(sx - 8, sy - 4, 10, 6, '#DC2626');
        drawRect(sx + 4, sy - 4, 6, 6, '#CBD5E1'); // Metal plug
        drawRect(sx - 5, sy - 2, 3, 2, Math.floor(time * 8) % 2 === 0 ? '#FEF08A' : '#991B1B');
      } else if (sprite === 'login_burst') {
        // Swarm of 3 bouncing brute-force keys!
        [-7, 0, 7].forEach((offset, idx) => {
          const dy = Math.round(Math.sin(time * 14 + idx * 2) * 3);
          drawRect(sx + offset - 3, sy - 10 + dy, 6, 6, '#EF4444');
          drawRect(sx + offset - 1, sy - 8 + dy, 2, 2, '#FEF08A');
          drawRect(sx + offset - 1, sy - 4 + dy, 2, 6, '#F87171');
        });
      } else if (sprite === 'backup' || sprite === 'policy_scroll') {
        const bg = isMalicious ? '#EF4444' : '#38BDF8';
        drawRect(sx - 9, sy - 10, 18, 14, bg);
        drawRect(sx - 7, sy - 8, 14, 10, '#FEF3C7');
        drawRect(sx - 5, sy - 5, 10, 2, '#64748B');
        drawRect(sx - 5, sy - 1, 7, 2, '#64748B');
      } else {
        // Data packet cube
        const outer = isMalicious ? '#DC2626' : '#2563EB';
        const inner = isMalicious ? '#FCA5A5' : '#93C5FD';
        drawRect(sx - 8, sy - 9, 16, 14, outer);
        drawRect(sx - 6, sy - 7, 12, 10, inner);
        drawRect(sx - 2, sy - 4, 4, 4, outer);
      }
    };

    const drawPixelBannerText = (text: string, x: number, y: number, color: string) => {
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F172A';
      ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
      ctx.fillStyle = color;
      ctx.fillText(text, Math.round(x), Math.round(y));
    };

    const renderFrame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      elapsed += dt;

      const {
        theme: curTheme,
        targetName: curTarget,
        placedBlocks: curBlocks,
        activeStep: curStep,
        stepProgress: prog,
        simStatus: status,
      } = propsRef.current;

      ctx.imageSmoothingEnabled = false;

      // Trigger one-shot particles & gentle shake at impact moment (prog >= 0.48)
      if (curStep) {
        const impactThreshold =
          curStep.outcome === 'blocked' || curStep.outcome === 'false_positive' ? 0.46 : 0.72;
        const burstKey = `${curStep.stepIndex}-${curStep.outcome}`;
        if (prog >= impactThreshold && lastBurstKey !== burstKey) {
          lastBurstKey = burstKey;
          if (curStep.outcome === 'blocked') {
            spawnParticles(BARRIER_X, LANE_Y - 4, 'spark', ['#34D399', '#6EE7B7', '#FEF08A'], 14);
          } else if (curStep.outcome === 'allowed') {
            spawnParticles(TARGET_X + 12, LANE_Y - 18, 'heart', ['#4ADE80', '#BBF7D0'], 6);
          } else if (curStep.outcome === 'false_positive') {
            spawnParticles(BARRIER_X - 8, LANE_Y - 12, 'pixel', ['#EF4444', '#FCA5A5', '#F59E0B'], 10);
            if (!reducedMotion) shakeTime = 0.2;
          } else if (curStep.outcome === 'breach') {
            if (!reducedMotion) shakeTime = 0.34;
            const visual: BreachVisual = curStep.breachVisual ?? 'server_smoke';
            if (visual === 'payroll_leak' || visual === 'budget_drain') {
              spawnParticles(TARGET_X + 14, LANE_Y - 22, 'dollar', ['#4ADE80', '#22C55E', '#FACC15'], 14);
            } else if (visual === 'crate_shatter') {
              spawnParticles(TARGET_X + 12, LANE_Y - 8, 'pixel', ['#E879F9', '#A855F7', '#F59E0B'], 18);
            } else {
              spawnParticles(TARGET_X + 14, LANE_Y - 18, 'smoke', ['#94A3B8', '#CBD5E1', '#EF4444'], 14);
            }
          }
        }
      } else {
        lastBurstKey = '';
      }

      if (shakeTime > 0) {
        shakeTime = Math.max(0, shakeTime - dt);
      }

      ctx.save();
      if (shakeTime > 0 && !reducedMotion) {
        const mag = shakeTime * 9;
        ctx.translate(
          Math.round((Math.random() - 0.5) * mag),
          Math.round((Math.random() - 0.5) * mag)
        );
      }

      // 1. Draw themed pixel world backdrop
      drawBackdrop(curTheme, elapsed);

      // 2. Determine actor mood & flashes
      const isBreachImpact =
        Boolean(curStep && curStep.outcome === 'breach' && prog >= 0.72) ||
        (status === 'failed' && !curStep);
      const isHappyImpact =
        Boolean(curStep && curStep.outcome === 'allowed' && prog >= 0.72) ||
        status === 'passed';
      const shieldFlash =
        curStep && curStep.outcome === 'blocked' && prog >= 0.45
          ? clamp(1 - (prog - 0.45) / 0.45, 0, 1)
          : 0;
      const falsePosFlash =
        curStep && curStep.outcome === 'false_positive' && prog >= 0.45
          ? clamp(1 - (prog - 0.45) / 0.45, 0, 1)
          : 0;

      // 3. Draw Target Actor (Receptionist Bot / Storehouse / Server / Safe)
      drawTargetActor(curTheme, elapsed, isBreachImpact, isHappyImpact);

      // 4. Draw Active Defense Barrier in center of room
      drawDefenseBarrier(curBlocks, elapsed, shieldFlash, falsePosFlash);

      // 5. Draw moving Packet / Visitor / Attack Sprite during active step
      if (curStep) {
        const startX = 24;
        let entityX = startX;
        let entityY = LANE_Y;
        let showEntity = true;
        let isAngry = false;

        if (curStep.outcome === 'blocked') {
          if (prog < 0.46) {
            const t = prog / 0.46;
            entityX = startX + (BARRIER_X - 18 - startX) * t;
          } else {
            // Bounce back & fade out
            const t = (prog - 0.46) / 0.54;
            entityX = BARRIER_X - 18 - t * 44;
            entityY = LANE_Y - Math.sin(t * Math.PI) * 18;
            if (t > 0.78) showEntity = false;
          }
        } else if (curStep.outcome === 'false_positive') {
          if (prog < 0.46) {
            const t = prog / 0.46;
            entityX = startX + (BARRIER_X - 18 - startX) * t;
          } else {
            // Friendly user stomps away angrily!
            isAngry = true;
            const t = (prog - 0.46) / 0.54;
            entityX = BARRIER_X - 18 - t * 52;
          }
        } else {
          // Allowed or Breach: travels all the way to the Target!
          const t = clamp(prog / 0.72, 0, 1);
          entityX = startX + (TARGET_X - 16 - startX) * t;
          if (prog > 0.86) showEntity = false;
        }

        if (showEntity) {
          drawEntitySprite(
            curStep.testCase.spriteType,
            curStep.testCase.isMalicious,
            entityX,
            entityY,
            elapsed,
            isAngry
          );
        }

        // Crisp outcome pop banner directly in the pixel scene
        if (curStep.outcome === 'blocked' && prog >= 0.46) {
          drawPixelBannerText('SHIELD BLOCKED!', BARRIER_X + 2, 74, '#4ADE80');
        } else if (curStep.outcome === 'false_positive' && prog >= 0.46) {
          drawPixelBannerText('FALSE POSITIVE!', BARRIER_X + 2, 74, '#FCA5A5');
        } else if (curStep.outcome === 'allowed' && prog >= 0.72) {
          drawPixelBannerText('SAFE PASS!', TARGET_X + 12, 74, '#4ADE80');
        } else if (curStep.outcome === 'breach' && prog >= 0.72) {
          drawPixelBannerText('BREACH REPLAY!', TARGET_X + 10, 74, '#F87171');
        }
      } else {
        // Idle ambient floating blue data sparkles showing the town is alive
        for (let i = 0; i < 3; i++) {
          const mx = ((elapsed * 22 + i * 106) % (W - 40)) + 16;
          const my = 122 + Math.sin(elapsed * 2 + i * 2) * 5;
          drawRect(mx, my, 3, 3, 'rgba(147, 197, 253, 0.45)');
        }
      }

      // 6. Update & draw pooled pixel particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind !== 'smoke') {
          p.vy += 68 * dt;
        }
        const fade = clamp(1 - p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = fade;
        if (p.kind === 'dollar') {
          // Crisp tiny green dollar bill rectangle!
          drawRect(p.x - 3, p.y - 2, 7, 5, '#16A34A');
          drawRect(p.x - 2, p.y - 1, 5, 3, '#86EFAC');
        } else if (p.kind === 'heart') {
          drawRect(p.x - 2, p.y - 2, 5, 4, p.color);
          drawRect(p.x - 1, p.y + 2, 3, 2, p.color);
        } else {
          drawRect(p.x, p.y, p.size, p.size, p.color);
        }
        ctx.globalAlpha = 1;
      }

      // Subtle bottom pixel floor labels for spatial clarity
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(0, H - 18, W, 18);
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('INCOMING', 10, H - 6);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#93C5FD';
      ctx.fillText('YOUR DEFENSES', BARRIER_X + 3, H - 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText(curTarget.toUpperCase().slice(0, 22), W - 10, H - 6);

      ctx.restore();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border-2 border-slate-800 bg-[#0F172A] shadow-sm">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        aria-label={`16-bit Pixel Stage showing ${targetName}`}
        className="block aspect-video w-full"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
};
