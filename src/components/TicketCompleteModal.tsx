import React, { useEffect } from 'react';
import {
  ArrowRight,
  Award,
  Map,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { AcronymEntry, LevelTicket } from '../types/game';
import { RichAcronymText } from './AcronymChip';
import { audioService } from '../engine/audioService';
import { sfx } from '../engine/sfx';

interface TicketCompleteModalProps {
  ticket: LevelTicket;
  nextTicket: LevelTicket | null;
  onNextTicket: () => void;
  onReplayTicket: () => void;
  onOpenCampaignMap: () => void;
  onSelectAcronym: (entry: AcronymEntry) => void;
}

export const TicketCompleteModal: React.FC<TicketCompleteModalProps> = ({
  ticket,
  nextTicket,
  onNextTicket,
  onReplayTicket,
  onOpenCampaignMap,
  onSelectAcronym,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenCampaignMap();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenCampaignMap]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-cleared-heading"
    >
      <div className="w-full max-w-lg rounded-2xl border-2 border-emerald-500 bg-white p-6 text-slate-900 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-xs font-bold text-emerald-700">
              Ticket Cleared · SY0-801 Obj {ticket.objectiveCode}
            </p>
            <h2
              id="ticket-cleared-heading"
              className="font-display text-2xl font-extrabold text-slate-900"
            >
              {ticket.title} Secured!
            </h2>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-500">
              SY0-801 Exam Takeaway
            </p>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                audioService.speakText(ticket.keyTakeaway);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-50"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Speak</span>
            </button>
          </div>
          <p className="mt-2 text-base leading-relaxed text-slate-800">
            <RichAcronymText
              text={ticket.keyTakeaway}
              onSelectAcronym={onSelectAcronym}
            />
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onReplayTicket();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onOpenCampaignMap();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              <Map className="h-4 w-4" aria-hidden="true" />
              <span>Worlds</span>
            </button>
          </div>

          {nextTicket ? (
            <button
              type="button"
              onClick={() => {
                sfx.playSnap();
                onNextTicket();
              }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 font-display text-sm font-extrabold text-white shadow-sm hover:bg-emerald-800 whitespace-nowrap"
            >
              <span>Next: {nextTicket.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sfx.playSnap();
                onOpenCampaignMap();
              }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 font-display text-sm font-extrabold text-white shadow-sm hover:bg-indigo-800 whitespace-nowrap"
            >
              <span>Explore All 5 Worlds</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
