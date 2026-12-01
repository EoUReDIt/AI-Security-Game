import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Shield,
  BookOpen,
} from 'lucide-react';
import { WORLDS, getTicketsByWorld } from '../data/levels';
import { LevelTicket } from '../types/game';
import { sfx } from '../engine/sfx';

interface CampaignMapProps {
  completedTicketIds: string[];
  onSelectTicket: (ticket: LevelTicket) => void;
  onBackToTitle: () => void;
  onOpenGlossary: () => void;
}

export const CampaignMap: React.FC<CampaignMapProps> = ({
  completedTicketIds,
  onSelectTicket,
  onBackToTitle,
  onOpenGlossary,
}) => {
  const totalTickets = WORLDS.reduce(
    (sum, w) => sum + getTicketsByWorld(w.id).length,
    0
  );

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900">
      {/* Compact Game Shell Header */}
      <header className="border-b-2 border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onBackToTitle();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Title</span>
            </button>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">
                SY0-801 Campaign Map
              </h1>
              <p className="text-sm text-slate-600 tabular-nums">
                5 Official Exam Domains · {completedTicketIds.length} of {totalTickets} Tickets Cleared · Jump into any shift
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOpenGlossary();
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-100 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <span>SY0-801 Glossary</span>
          </button>
        </div>
      </header>

      {/* 5 SY0-801 Worlds Grid */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {WORLDS.map((world) => {
            const tickets = getTicketsByWorld(world.id);
            const clearedInWorld = tickets.filter((t) =>
              completedTicketIds.includes(t.id)
            ).length;

            return (
              <section
                key={world.id}
                className="flex flex-col justify-between rounded-xl border-2 border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-mono text-xs font-bold text-slate-500">
                      World {world.id} · {world.domainCode} · {world.examWeight}
                    </p>
                    <p className="font-mono text-xs font-bold tabular-nums text-emerald-700">
                      {clearedInWorld}/{tickets.length} Cleared
                    </p>
                  </div>

                  <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                    {world.name}
                  </h2>
                  <p className="text-sm font-semibold text-indigo-800">
                    {world.domainTitle}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {world.mechanicSummary}
                  </p>

                  {/* Ticket List */}
                  <div className="mt-5 space-y-3">
                    {tickets.map((ticket) => {
                      const isDone = completedTicketIds.includes(ticket.id);
                      return (
                        <button
                          key={ticket.id}
                          type="button"
                          onClick={() => {
                            sfx.playSnap();
                            onSelectTicket(ticket);
                          }}
                          className={`group flex w-full items-center justify-between gap-4 rounded-xl border-2 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                            isDone
                              ? 'border-emerald-300 bg-emerald-50/50 hover:border-emerald-500'
                              : ticket.featured
                                ? 'border-indigo-300 bg-indigo-50/40 hover:border-indigo-600'
                                : 'border-slate-200 bg-slate-50 hover:border-slate-400'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            {isDone ? (
                              <CheckCircle2
                                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                                aria-label="Cleared"
                              />
                            ) : ticket.featured ? (
                              <Shield
                                className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700"
                                aria-label="Featured shift"
                              />
                            ) : (
                              <Circle
                                className="mt-0.5 h-5 w-5 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-slate-500">
                                <span className="font-mono text-indigo-800">
                                  Obj {ticket.objectiveCode}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  {ticket.estimatedMinutes} min
                                </span>
                                {ticket.featured && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-indigo-700 font-bold">
                                      Featured Shift
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="mt-0.5 font-display text-base font-bold text-slate-900">
                                {ticket.title}
                              </p>
                              <p className="text-sm text-slate-600">
                                {ticket.subtitle}
                              </p>
                            </div>
                          </div>

                          <ArrowRight
                            className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-700"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
};
