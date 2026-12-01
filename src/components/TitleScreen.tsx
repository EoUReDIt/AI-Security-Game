import React, { useEffect, useState } from 'react';
import { ArrowRight, Map, ShieldCheck, Volume2 } from 'lucide-react';
import { audioService } from '../engine/audioService';
import { sfx } from '../engine/sfx';

interface TitleScreenProps {
  completedCount: number;
  totalCount: number;
  onStartFeatured: () => void;
  onOpenCampaignMap: () => void;
}

const BACKDROP_URL = '/src/assets/images/pixelguard_title_backdrop_1796147978101.jpg';
const EMBLEM_URL = '/src/assets/images/pixelguard_emblem_badge_1796147977605.jpg';

export const TitleScreen: React.FC<TitleScreenProps> = ({
  completedCount,
  totalCount,
  onStartFeatured,
  onOpenCampaignMap,
}) => {
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [emblemFailed, setEmblemFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sfx.playSnap();
        onStartFeatured();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStartFeatured]);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#1D2D44] text-white">
      {/* Full-viewport 16-bit Pixel Citadel Key-Art Backdrop */}
      {!backdropFailed ? (
        <img
          src={BACKDROP_URL}
          alt="PixelGuard 16-bit sunlit cybersecurity citadel town with five architectural districts"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#162338] via-[#1E3352] to-[#294366]"
          aria-hidden="true"
        />
      )}

      {/* Measured contrast scrim strictly over the left calm negative-space region */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/78 to-[#0F172A]/15"
        aria-hidden="true"
      />

      {/* Main Title Centerpiece */}
      <main className="relative z-10 flex flex-1 items-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="max-w-xl">
          {/* Bespoke 16-bit Crest + SVG Title Lockup */}
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-amber-400/80 bg-[#0B1228] shadow-lg">
              {!emblemFailed ? (
                <img
                  src={EMBLEM_URL}
                  alt="PixelGuard Shield Emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setEmblemFailed(true)}
                  className="h-full w-full object-cover"
                  style={{ imageRendering: 'pixelated' }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-amber-400">
                  <ShieldCheck className="h-9 w-9" />
                </div>
              )}
            </div>

            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-amber-300">
                COMPTIA SECURITY+ · SY0-801 (V8)
              </p>
              {/* Bespoke inline SVG title lockup */}
              <svg
                viewBox="0 0 360 54"
                className="mt-0.5 h-11 w-auto max-w-full"
                role="img"
                aria-label="PixelGuard"
              >
                <defs>
                  <linearGradient id="pgGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FEF3C7" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
                <text
                  x="0"
                  y="42"
                  fill="#0F172A"
                  fontFamily="Outfit, sans-serif"
                  fontWeight="800"
                  fontSize="44"
                  letterSpacing="-0.5"
                  transform="translate(2, 3)"
                >
                  PixelGuard
                </text>
                <text
                  x="0"
                  y="42"
                  fill="#FFFFFF"
                  fontFamily="Outfit, sans-serif"
                  fontWeight="800"
                  fontSize="44"
                  letterSpacing="-0.5"
                >
                  Pixel
                </text>
                <text
                  x="108"
                  y="42"
                  fill="url(#pgGold)"
                  fontFamily="Outfit, sans-serif"
                  fontWeight="800"
                  fontSize="44"
                  letterSpacing="-0.5"
                >
                  Guard
                </text>
              </svg>
            </div>
          </div>

          <p className="mt-5 text-lg leading-relaxed text-slate-200 text-balance">
            Snap defense blocks together to guard a live 16-bit security network.
            Unhurried, visual, and audio-guided—built for clear thinking with zero countdown timers.
          </p>

          <p className="mt-3 font-mono text-xs text-slate-300 tabular-nums">
            5 SY0-801 Domains · 10 Playable Shifts · {completedCount}/{totalCount} Tickets Cleared
          </p>

          {/* Primary & Secondary Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => {
                sfx.playSnap();
                onStartFeatured();
              }}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl bg-amber-400 px-6 py-3.5 font-display text-base font-extrabold text-slate-950 shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
            >
              <span>
                {completedCount > 0 ? 'Continue Shift' : 'Start Shift: AI Receptionist'}
              </span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onOpenCampaignMap();
              }}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border-2 border-slate-400/50 bg-slate-900/75 px-5 py-3.5 font-display text-base font-bold text-white transition-colors hover:border-white hover:bg-slate-900 whitespace-nowrap"
            >
              <Map className="h-4 w-4 text-sky-300" aria-hidden="true" />
              <span>Campaign Map</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                audioService.speak('welcome_intro');
              }}
              aria-label="Listen to welcome narration"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-slate-500/50 bg-slate-900/60 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>Listen</span>
            </button>
          </div>
        </div>
      </main>

      {/* Single flat control-hint line */}
      <footer className="relative z-10 px-6 py-4 sm:px-12 lg:px-16">
        <p className="font-mono text-xs text-slate-300/90">
          Enter / Space Start · Click or Drag Blocks to Snap · H Spoken Hint · Esc World Map
        </p>
      </footer>
    </div>
  );
};
