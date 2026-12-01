import React from 'react';
import {
  Ban,
  Bell,
  Cloud,
  Database,
  Eye,
  FileText,
  Filter,
  Hash,
  KeyRound,
  Lock,
  Scale,
  Shield,
  Usb,
  Volume2,
  Zap,
  BrickWall,
} from 'lucide-react';
import { AcronymEntry, BlockCategory, ScratchBlock } from '../types/game';
import { AcronymChip } from './AcronymChip';
import { audioService } from '../engine/audioService';
import { sfx } from '../engine/sfx';

export const CATEGORY_STYLES: Record<
  BlockCategory,
  {
    label: string;
    bg: string;
    border: string;
    headerBg: string;
    text: string;
    iconColor: string;
    notchFill: string;
  }
> = {
  trigger: {
    label: 'Trigger',
    bg: 'bg-amber-50',
    border: 'border-amber-600',
    headerBg: 'bg-amber-100',
    text: 'text-amber-950',
    iconColor: 'text-amber-700',
    notchFill: '#D97706',
  },
  control: {
    label: 'Control',
    bg: 'bg-blue-50',
    border: 'border-blue-700',
    headerBg: 'bg-blue-100',
    text: 'text-slate-900',
    iconColor: 'text-blue-700',
    notchFill: '#1D4ED8',
  },
  response: {
    label: 'Response',
    bg: 'bg-emerald-50',
    border: 'border-emerald-700',
    headerBg: 'bg-emerald-100',
    text: 'text-emerald-950',
    iconColor: 'text-emerald-700',
    notchFill: '#047857',
  },
};

export function renderBlockIcon(iconKey: ScratchBlock['iconKey'], className: string) {
  switch (iconKey) {
    case 'filter':
      return <Filter className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'lock':
      return <Lock className={className} aria-hidden="true" />;
    case 'ban':
      return <Ban className={className} aria-hidden="true" />;
    case 'database':
      return <Database className={className} aria-hidden="true" />;
    case 'hash':
      return <Hash className={className} aria-hidden="true" />;
    case 'key':
      return <KeyRound className={className} aria-hidden="true" />;
    case 'bolt':
      return <Zap className={className} aria-hidden="true" />;
    case 'bell':
      return <Bell className={className} aria-hidden="true" />;
    case 'wall':
      return <BrickWall className={className} aria-hidden="true" />;
    case 'cloud':
      return <Cloud className={className} aria-hidden="true" />;
    case 'scale':
      return <Scale className={className} aria-hidden="true" />;
    case 'usb':
      return <Usb className={className} aria-hidden="true" />;
    case 'eye':
      return <Eye className={className} aria-hidden="true" />;
    default:
      return <FileText className={className} aria-hidden="true" />;
  }
}

interface ScratchBlockCardProps {
  block: ScratchBlock;
  isPlaced?: boolean;
  isHighlighted?: boolean;
  disabled?: boolean;
  onClickSnap?: () => void;
  onSelectAcronym: (entry: AcronymEntry) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  rightActions?: React.ReactNode;
}

export const ScratchBlockCard: React.FC<ScratchBlockCardProps> = ({
  block,
  isPlaced = false,
  isHighlighted = false,
  disabled = false,
  onClickSnap,
  onSelectAcronym,
  draggable = true,
  onDragStart,
  rightActions,
}) => {
  const style = CATEGORY_STYLES[block.category];

  return (
    <div
      draggable={draggable && !disabled}
      onDragStart={onDragStart}
      onClick={() => {
        if (!disabled && onClickSnap) {
          onClickSnap();
        }
      }}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled && onClickSnap) {
          e.preventDefault();
          onClickSnap();
        }
      }}
      role={onClickSnap ? 'button' : undefined}
      tabIndex={onClickSnap && !disabled ? 0 : undefined}
      aria-disabled={disabled}
      className={`group relative select-none rounded-xl border-2 transition-transform duration-150 ${style.bg} ${style.border} ${
        isHighlighted
          ? 'ring-4 ring-amber-300 shadow-md scale-[1.01]'
          : 'shadow-xs'
      } ${
        onClickSnap && !disabled
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'
          : ''
      } ${isPlaced ? 'opacity-65' : ''}`}
    >
      {/* Interlocking Scratch Top-Notch Connector visual */}
      <div
        className="pointer-events-none absolute -top-[2px] left-6 h-1.5 w-8 rounded-b-sm"
        style={{ backgroundColor: style.notchFill }}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-2 p-3.5">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 ${style.headerBg}`}
          >
            {renderBlockIcon(block.iconKey, `h-5 w-5 ${style.iconColor}`)}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-mono text-xs font-bold text-slate-600">
                {style.label}
              </span>
              {isPlaced && (
                <span className="text-xs font-semibold text-emerald-800">
                  · Snapped
                </span>
              )}
            </div>

            <p className={`mt-0.5 font-display text-base font-bold leading-snug ${style.text}`}>
              {block.label}
            </p>
            <p className="mt-1 text-sm leading-snug text-slate-700">
              {block.shortHint}
            </p>

            {block.acronyms && block.acronyms.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {block.acronyms.map((term) => (
                  <AcronymChip
                    key={term}
                    term={term}
                    onSelect={onSelectAcronym}
                    compact
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sfx.playClick();
              audioService.speakText(`${block.label}. ${block.shortHint}`);
            }}
            title={`Listen to ${block.label}`}
            aria-label={`Read aloud ${block.label}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-white/80 text-slate-700 hover:bg-white hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          </button>
          {rightActions}
        </div>
      </div>

      {/* Interlocking Scratch Bottom Tab */}
      <div
        className="pointer-events-none absolute -bottom-[5px] left-6 h-1.5 w-8 rounded-b-sm"
        style={{ backgroundColor: style.notchFill }}
        aria-hidden="true"
      />
    </div>
  );
};
