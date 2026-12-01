import React from 'react';
import { AcronymEntry, BlockCategory, ScratchBlock } from '../types/game';
import { ScratchBlockCard } from './ScratchBlockCard';

interface BlockPaletteProps {
  blocks: ScratchBlock[];
  placedBlockIds: Set<string>;
  disabled: boolean;
  onSnapBlock: (block: ScratchBlock) => void;
  onSelectAcronym: (entry: AcronymEntry) => void;
}

const CATEGORY_ORDER: { key: BlockCategory; heading: string }[] = [
  { key: 'trigger', heading: 'Triggers (IF / WHEN)' },
  { key: 'control', heading: 'Controls (Inspect & Protect)' },
  { key: 'response', heading: 'Responses (Act & Alert)' },
];

export const BlockPalette: React.FC<BlockPaletteProps> = ({
  blocks,
  placedBlockIds,
  disabled,
  onSnapBlock,
  onSelectAcronym,
}) => {
  const grouped = CATEGORY_ORDER.map((cat) => ({
    ...cat,
    items: blocks.filter((b) => b.category === cat.key),
  })).filter((g) => g.items.length > 0);

  return (
    <aside
      aria-label="Defense Block Palette"
      className="flex flex-col rounded-xl border-2 border-slate-200 bg-white p-4"
    >
      <div className="border-b border-slate-200 pb-3">
        <h2 className="font-display text-lg font-extrabold text-slate-900">
          1. Defense Blocks
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Click or drag a block to snap it into your pipeline.
        </p>
      </div>

      <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
        {grouped.map((group) => (
          <div key={group.key}>
            <h3 className="mb-2.5 text-xs font-bold text-slate-500">
              {group.heading}
            </h3>
            <div className="space-y-3">
              {group.items.map((block) => {
                const isPlaced = placedBlockIds.has(block.id);
                return (
                  <ScratchBlockCard
                    key={block.id}
                    block={block}
                    isPlaced={isPlaced}
                    disabled={disabled || isPlaced}
                    onClickSnap={() => onSnapBlock(block)}
                    onSelectAcronym={onSelectAcronym}
                    draggable={!disabled && !isPlaced}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', block.id);
                      e.dataTransfer.effectAllowed = 'copyMove';
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
