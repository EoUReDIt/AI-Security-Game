import React from 'react';
import { BookOpen } from 'lucide-react';
import { ACRONYMS } from '../data/acronyms';
import { AcronymEntry } from '../types/game';
import { sfx } from '../engine/sfx';

interface AcronymChipProps {
  term: string;
  onSelect: (entry: AcronymEntry) => void;
  compact?: boolean;
}

export const AcronymChip: React.FC<AcronymChipProps> = ({
  term,
  onSelect,
  compact = false,
}) => {
  const key = term === 'SHA-256' ? 'SHA' : term.toUpperCase();
  const entry = ACRONYMS[key];
  if (!entry) {
    return <span>{term}</span>;
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        sfx.playClick();
        onSelect(entry);
      }}
      title={`${entry.term}: ${entry.expansion} (Click for plain-English analogy)`}
      className={`inline-flex items-center gap-1 rounded border border-indigo-300 bg-indigo-50 font-semibold text-indigo-900 transition-colors hover:border-indigo-500 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[0.8em]' : 'px-2 py-0.5 text-[0.88em]'
      }`}
    >
      <BookOpen className="h-3 w-3 shrink-0 text-indigo-600" aria-hidden="true" />
      <span>{entry.term}</span>
    </button>
  );
};

// Regex matching known CompTIA SY0-801 acronyms as whole words
const ACRONYM_PATTERN =
  /\b(SHA-256|SOAR|SIEM|DKIM|RBAC|PKI|PII|DLP|LLM|AES|CIA|SPF|DMZ|MFA|ZTA|UPS|AAA|EDR|WAF|SLA|NDA)\b/g;

interface RichAcronymTextProps {
  text: string;
  onSelectAcronym: (entry: AcronymEntry) => void;
}

/**
 * Automatically turns any CompTIA SY0-801 acronym inside prose into a clickable
 * Glossary Chip with a plain-English analogy popover & Speak button.
 */
export const RichAcronymText: React.FC<RichAcronymTextProps> = ({
  text,
  onSelectAcronym,
}) => {
  const parts = text.split(ACRONYM_PATTERN);
  return (
    <>
      {parts.map((part, idx) => {
        const lookupKey = part === 'SHA-256' ? 'SHA' : part;
        if (ACRONYMS[lookupKey]) {
          return (
            <React.Fragment key={`${part}-${idx}`}>
              <AcronymChip term={part} onSelect={onSelectAcronym} compact />
            </React.Fragment>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
