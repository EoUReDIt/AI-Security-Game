import React from 'react';
import {
  BookOpen,
  Map,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AudioNarrationState, LevelTicket, NarrationRate } from '../types/game';
import { WORLDS } from '../data/levels';
import { audioService } from '../engine/audioService';
import { sfx } from '../engine/sfx';

export type TextScale = 100 | 125 | 150;

interface TopBarProps {
  ticket: LevelTicket;
  completedCount: number;
  totalCount: number;
  textScale: TextScale;
  onChangeTextScale: (scale: TextScale) => void;
  audioState: AudioNarrationState;
  sfxMuted: boolean;
  onToggleSfxMute: () => void;
  onOpenCampaignMap: () => void;
  onOpenHelpGlossary: () => void;
  onPlayBriefing: () => void;
}

const RATES: NarrationRate[] = [0.85, 1.0, 1.25, 1.5];

export const TopBar: React.FC<TopBarProps> = ({
  ticket,
  completedCount,
  totalCount,
  textScale,
  onChangeTextScale,
  audioState,
  sfxMuted,
  onToggleSfxMute,
  onOpenCampaignMap,
  onOpenHelpGlossary,
  onPlayBriefing,
}) => {
  const world = WORLDS.find((w) => w.id === ticket.worldId) ?? WORLDS[0];

  const handlePlayPause = () => {
    sfx.playClick();
    if (audioState.isSpeaking) {
      if (audioState.isPaused) {
        audioService.resume();
      } else {
        audioService.pause();
      }
    } else {
      onPlayBriefing();
    }
  };

  const cycleSpeed = () => {
    sfx.playClick();
    const idx = RATES.indexOf(audioState.rate);
    const next = RATES[(idx + 1) % RATES.length];
    audioService.setRate(next);
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 bg-white px-4 py-2.5 text-slate-900">
      {/* Left: Campaign Map Switcher & Progress */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onOpenCampaignMap();
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border-2 border-slate-800 bg-slate-900 px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap shrink-0"
        >
          <Map className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span>Worlds</span>
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 whitespace-nowrap">
            <span>World {world.id}: {world.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-indigo-700">Obj {ticket.objectiveCode}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              {completedCount}/{totalCount} Cleared
            </span>
          </div>
          <h1 className="truncate font-display text-base font-bold text-slate-900">
            {ticket.title}
          </h1>
        </div>
      </div>

      {/* Center & Right Controls: Text Scale + TTS Audiobook Bar + Help */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Accessible Text Scale Toggle (100% / 125% / 150%) */}
        <div
          className="flex items-center rounded-lg border border-slate-300 bg-slate-100 p-0.5"
          role="group"
          aria-label="Text size scale"
        >
          {([100, 125, 150] as TextScale[]).map((scale) => (
            <button
              key={scale}
              type="button"
              onClick={() => {
                sfx.playClick();
                onChangeTextScale(scale);
              }}
              aria-pressed={textScale === scale}
              className={`min-h-[36px] rounded-md px-2.5 text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                textScale === scale
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {scale}%
            </button>
          ))}
        </div>

        {/* TTS Audiobook Controls */}
        <div
          className="flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 p-0.5"
          role="group"
          aria-label="Narration controls"
        >
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={
              audioState.isSpeaking && !audioState.isPaused
                ? 'Pause narration'
                : 'Play narration'
            }
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              audioState.isSpeaking && !audioState.isPaused
                ? 'bg-amber-500 text-slate-950'
                : 'bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {audioState.isSpeaking && !audioState.isPaused ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Listen</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              audioService.replay();
            }}
            title="Replay last spoken line"
            aria-label="Replay narration"
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-700 hover:bg-white hover:text-slate-900 shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={cycleSpeed}
            title="Change narration speed"
            className="min-h-[36px] rounded-md px-2 font-mono text-xs font-bold tabular-nums text-slate-700 hover:bg-white hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            {audioState.rate}x
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              audioService.setAutoRead(!audioState.autoRead);
            }}
            aria-pressed={audioState.autoRead}
            className={`min-h-[36px] rounded-md px-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              audioState.autoRead
                ? 'bg-indigo-700 text-white'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            Auto-Read: {audioState.autoRead ? 'On' : 'Off'}
          </button>
        </div>

        {/* SFX Mute */}
        <button
          type="button"
          onClick={onToggleSfxMute}
          aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={sfxMuted ? 'Sound effects muted' : 'Sound effects on'}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 shrink-0"
        >
          {sfxMuted ? (
            <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4 text-slate-800" aria-hidden="true" />
          )}
        </button>

        {/* Glossary & Help */}
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onOpenHelpGlossary();
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
        >
          <BookOpen className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <span>Glossary</span>
        </button>
      </div>
    </header>
  );
};
