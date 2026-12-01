import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  PlusCircle,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  AcronymEntry,
  LevelTicket,
  ScratchBlock,
} from '../types/game';
import { NARRATION_CLIPS } from '../data/narration';
import { RichAcronymText } from './AcronymChip';
import { ScratchBlockCard } from './ScratchBlockCard';
import { sfx } from '../engine/sfx';

interface WorkspaceProps {
  ticket: LevelTicket;
  slots: (ScratchBlock | null)[];
  selectedSlotIndex: number;
  activeHighlightId: string | null;
  highlightedBlockIds: string[];
  disabled: boolean;
  onSelectSlot: (idx: number) => void;
  onDropBlockInSlot: (blockId: string, slotIdx: number) => void;
  onRemoveSlot: (slotIdx: number) => void;
  onMoveSlot: (slotIdx: number, direction: -1 | 1) => void;
  onSelectAcronym: (entry: AcronymEntry) => void;
  onSpeakBriefing: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  ticket,
  slots,
  selectedSlotIndex,
  activeHighlightId,
  highlightedBlockIds,
  disabled,
  onSelectSlot,
  onDropBlockInSlot,
  onRemoveSlot,
  onMoveSlot,
  onSelectAcronym,
  onSpeakBriefing,
}) => {
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const briefingText =
    NARRATION_CLIPS[ticket.briefingClipId]?.text ?? ticket.subtitle;
  const isBriefingGlowing = activeHighlightId === 'briefing-card';

  return (
    <section
      aria-label="Defense Pipeline Workspace"
      className="flex flex-col rounded-xl border-2 border-slate-200 bg-white p-4"
    >
      {/* Ticket Briefing Card (<= 25 words, read-along TTS highlight + clickable Acronyms) */}
      <div
        id="briefing-card"
        className={`rounded-xl border-2 p-4 transition-all duration-200 ${
          isBriefingGlowing
            ? 'border-amber-500 bg-amber-50/70 ring-4 ring-amber-200'
            : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold text-indigo-700">
              Shift Ticket · SY0-801 Obj {ticket.objectiveCode}
            </p>
            <h2 className="mt-0.5 font-display text-lg font-extrabold text-slate-900">
              2. Defense Pipeline
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onSpeakBriefing();
            }}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50 whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Read Briefing</span>
          </button>
        </div>

        <p className="mt-2.5 text-base leading-relaxed text-slate-800">
          <RichAcronymText
            text={briefingText}
            onSelectAcronym={onSelectAcronym}
          />
        </p>
      </div>

      {/* Interlocking Scratch Pipeline */}
      <div className="mt-5 flex flex-1 flex-col">
        {/* Top Event Trigger Cap */}
        <div className="relative rounded-t-2xl rounded-b-lg border-2 border-slate-800 bg-slate-900 px-4 py-3 text-white shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-bold leading-snug">
              {ticket.pipelineEventLabel}
            </p>
          </div>
          {/* Bottom Scratch puzzle connector tab */}
          <div
            className="pointer-events-none absolute -bottom-[6px] left-6 h-1.5 w-8 rounded-b-sm bg-slate-900"
            aria-hidden="true"
          />
        </div>

        {/* Defense Slots */}
        <div className="mt-3 space-y-3.5">
          {slots.map((block, idx) => {
            const slotLabel =
              ticket.slotPrompts?.[idx] ?? `Defense Slot ${idx + 1}`;
            const isSelected = selectedSlotIndex === idx;
            const isDragOver = dragOverIdx === idx;
            const isActiveInSim = Boolean(
              block && highlightedBlockIds.includes(block.id)
            );

            return (
              <div
                key={idx}
                onDragOver={(e) => {
                  if (disabled) return;
                  e.preventDefault();
                  setDragOverIdx(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIdx === idx) setDragOverIdx(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverIdx(null);
                  if (disabled) return;
                  const blockId = e.dataTransfer.getData('text/plain');
                  if (blockId) {
                    onDropBlockInSlot(blockId, idx);
                  }
                }}
                className="relative"
              >
                {/* Connector Arrow Line */}
                <div
                  className="mb-1.5 flex items-center gap-2 pl-7 text-xs font-bold text-slate-500"
                  aria-hidden="true"
                >
                  <span>↓</span>
                  <span>{slotLabel}</span>
                </div>

                {block ? (
                  <ScratchBlockCard
                    block={block}
                    isHighlighted={isActiveInSim}
                    disabled={disabled}
                    draggable={false}
                    onSelectAcronym={onSelectAcronym}
                    rightActions={
                      !disabled ? (
                        <div className="flex items-center gap-1">
                          {slots.length > 1 && idx > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onMoveSlot(idx, -1);
                              }}
                              aria-label={`Move ${block.label} up`}
                              title="Move up"
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-black/10 bg-white/90 text-slate-700 hover:bg-white"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                          {slots.length > 1 && idx < slots.length - 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onMoveSlot(idx, 1);
                              }}
                              aria-label={`Move ${block.label} down`}
                              title="Move down"
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-black/10 bg-white/90 text-slate-700 hover:bg-white"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveSlot(idx);
                            }}
                            aria-label={`Remove ${block.label} from slot ${idx + 1}`}
                            title="Remove block"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : null
                    }
                  />
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      sfx.playClick();
                      onSelectSlot(idx);
                    }}
                    className={`flex min-h-[76px] w-full items-center justify-between gap-3 rounded-xl border-2 border-dashed px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                      isDragOver
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : isSelected
                          ? 'border-indigo-500 bg-indigo-50/50 text-slate-900'
                          : 'border-slate-300 bg-slate-50/70 text-slate-600 hover:border-slate-400 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <PlusCircle
                        className={`h-5 w-5 shrink-0 ${
                          isSelected || isDragOver
                            ? 'text-indigo-600'
                            : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold">
                          {isDragOver
                            ? 'Release to Snap Block Here'
                            : isSelected
                              ? 'Selected Slot — Click any block on the left'
                              : 'Empty Defense Slot'}
                        </p>
                        <p className="text-xs text-slate-500">
                          Click to target this slot, or drag a block here
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                      #{idx + 1}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Helpful cognitive-load status footer inside Workspace */}
        <p className="mt-auto pt-4 font-mono text-xs text-slate-500 tabular-nums">
          {slots.filter(Boolean).length} of {ticket.maxSlots} slots filled · No timer · Swap blocks anytime
        </p>
      </div>
    </section>
  );
};
