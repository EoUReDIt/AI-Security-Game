import React, { useEffect } from 'react';
import { Volume2, X, BookOpen, Search } from 'lucide-react';
import { AcronymEntry } from '../types/game';
import { ACRONYM_LIST } from '../data/acronyms';
import { audioService } from '../engine/audioService';
import { sfx } from '../engine/sfx';

interface GlossaryPopoverProps {
  entry: AcronymEntry | null;
  isSpeakingThis: boolean;
  onClose: () => void;
}

export const GlossaryPopover: React.FC<GlossaryPopoverProps> = ({
  entry,
  isSpeakingThis,
  onClose,
}) => {
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, onClose]);

  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-term-heading"
      onClick={onClose}
    >
      <div
        id="glossary-popover"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-xl border-2 bg-white p-6 text-slate-900 shadow-xl transition-all ${
          isSpeakingThis
            ? 'border-amber-500 ring-4 ring-amber-200'
            : 'border-slate-300'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              SY0-801 Glossary · Domain {entry.domain}
            </p>
            <h2
              id="glossary-term-heading"
              className="mt-1 font-display text-2xl font-bold text-slate-900"
            >
              {entry.term}
            </h2>
            <p className="text-sm font-semibold text-indigo-800">{entry.expansion}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close glossary card"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-500">Plain-English Analogy</p>
          <p className="mt-1.5 text-base leading-relaxed text-slate-800">
            {entry.analogy}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              audioService.speak(entry.ttsClipId);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>{isSpeakingThis ? 'Speaking...' : 'Speak Definition'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};

interface GlossaryDirectoryModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlossaryDirectoryModal: React.FC<GlossaryDirectoryModalProps> = ({
  open,
  onClose,
}) => {
  const [query, setQuery] = React.useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = ACRONYM_LIST.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.term.toLowerCase().includes(q) ||
      item.expansion.toLowerCase().includes(q) ||
      item.analogy.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-glossary-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86vh] w-full max-w-3xl flex-col rounded-xl border-2 border-slate-300 bg-white text-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-indigo-700" aria-hidden="true" />
            <div>
              <h2 id="help-glossary-title" className="font-display text-xl font-bold">
                SY0-801 Glossary & Controls
              </h2>
              <p className="text-xs text-slate-500">
                Click Speak on any acronym · Zero countdown timers · Snap blocks by clicking or dragging
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help and glossary"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Controls Guide */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 px-6 py-3 sm:grid-cols-3">
          <div>
            <p className="text-xs font-bold text-slate-800">Click or Drag Blocks</p>
            <p className="text-xs text-slate-600">
              Click any defense block to snap it into the next open slot, or drag it onto a specific slot.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Safe Breach Replays</p>
            <p className="text-xs text-slate-600">
              No timers and no Game Over. Wrong combos play a short visual replay showing what happened.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Keyboard Shortcuts</p>
            <p className="text-xs text-slate-600">
              Space to run simulation · H for spoken hint · R to reset slots · Esc to return to map.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="border-b border-slate-200 px-6 py-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SY0-801 acronyms (e.g. PII, SOAR, DMZ, PKI)..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Acronym Cards */}
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-6 sm:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.term}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-bold text-slate-900">
                    {item.term}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    Domain {item.domain}
                  </span>
                </div>
                <p className="text-xs font-semibold text-indigo-800">{item.expansion}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {item.analogy}
                </p>
              </div>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    audioService.speak(item.ttsClipId);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-50 whitespace-nowrap"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Speak</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
