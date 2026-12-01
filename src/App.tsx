import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Volume2,
} from 'lucide-react';
import {
  AcronymEntry,
  AudioNarrationState,
  LevelTicket,
  ScratchBlock,
  SimulationResult,
  SimulationStepEvent,
} from './types/game';
import { LEVEL_TICKETS, getTicketById } from './data/levels';
import { NARRATION_CLIPS } from './data/narration';
import { evaluatePipeline } from './engine/evaluator';
import { audioService } from './engine/audioService';
import { sfx } from './engine/sfx';
import { TitleScreen } from './components/TitleScreen';
import { CampaignMap } from './components/CampaignMap';
import { TextScale, TopBar } from './components/TopBar';
import { BlockPalette } from './components/BlockPalette';
import { Workspace } from './components/Workspace';
import { PixelStage } from './components/PixelStage';
import { RichAcronymText } from './components/AcronymChip';
import {
  GlossaryDirectoryModal,
  GlossaryPopover,
} from './components/GlossaryPopover';
import { TicketCompleteModal } from './components/TicketCompleteModal';

type GameScreen = 'TITLE_MENU' | 'CAMPAIGN_MAP' | 'PLAYING';
type SimStatus = 'idle' | 'running' | 'paused' | 'passed' | 'failed';

const STORAGE_KEY_COMPLETED = 'pixelguard_sy0801_completed_v1';
const STORAGE_KEY_SCALE = 'pixelguard_sy0801_textscale_v1';
const STEP_DURATION_MS = 2300; // Unhurried, readable animation pace

function loadCompleted(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COMPLETED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadTextScale(): TextScale {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SCALE);
    if (raw === '125') return 125;
    if (raw === '150') return 150;
  } catch {
    // ignore
  }
  return 100;
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [activeTicketId, setActiveTicketId] = useState<string>('w2_obj2_6_ai_receptionist');
  const [completedIds, setCompletedIds] = useState<string[]>(loadCompleted);
  const [textScale, setTextScale] = useState<TextScale>(loadTextScale);
  const [sfxMuted, setSfxMuted] = useState(false);

  // Audio narration reactive state
  const [audioState, setAudioState] = useState<AudioNarrationState>(() =>
    audioService.getState()
  );

  // Popovers & Modals
  const [activeAcronym, setActiveAcronym] = useState<AcronymEntry | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  // Active Ticket Workspace & Simulation State
  const ticket: LevelTicket = useMemo(
    () => getTicketById(activeTicketId),
    [activeTicketId]
  );

  const [slots, setSlots] = useState<(ScratchBlock | null)[]>(() =>
    Array(ticket.maxSlots).fill(null)
  );
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number>(0);
  const [simStatus, setSimStatus] = useState<SimStatus>('idle');
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(-1);
  const [stepProgress, setStepProgress] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<SimulationStepEvent[]>([]);
  const [captionText, setCaptionText] = useState<string>(
    'Snap defense blocks into your pipeline, then press Run Simulation.'
  );
  const [hintIndex, setHintIndex] = useState<number>(0);

  // Simulation playback refs for clean pause/resume/step control without stale closures
  const simStatusRef = useRef<SimStatus>('idle');
  const stepElapsedRef = useRef<number>(0);
  const stepSoundFiredRef = useRef<number>(-1);
  simStatusRef.current = simStatus;

  // Subscribe to AudioNarrationService
  useEffect(() => {
    return audioService.subscribe(setAudioState);
  }, []);

  // Apply accessible root font scaling (100% / 125% / 150%) smoothly
  useEffect(() => {
    document.documentElement.style.fontSize = `${textScale}%`;
    try {
      localStorage.setItem(STORAGE_KEY_SCALE, String(textScale));
    } catch {
      // ignore
    }
    return () => {
      document.documentElement.style.fontSize = '100%';
    };
  }, [textScale]);

  // Persist completed tickets
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  const resetTicketState = useCallback((nextTicket: LevelTicket, autoSpeak: boolean) => {
    audioService.stop();
    setSlots(Array(nextTicket.maxSlots).fill(null));
    setSelectedSlotIdx(0);
    setSimStatus('idle');
    setSimResult(null);
    setCurrentStepIdx(-1);
    setStepProgress(0);
    setCompletedSteps([]);
    setShowVictoryModal(false);
    setHintIndex(0);
    stepElapsedRef.current = 0;
    stepSoundFiredRef.current = -1;
    setCaptionText(
      NARRATION_CLIPS[nextTicket.briefingClipId]?.text ??
        'Snap defense blocks into your pipeline, then press Run Simulation.'
    );
    if (autoSpeak && audioService.getState().autoRead) {
      window.setTimeout(() => {
        audioService.speak(nextTicket.briefingClipId);
      }, 150);
    }
  }, []);

  const openTicket = useCallback(
    (nextTicket: LevelTicket) => {
      setActiveTicketId(nextTicket.id);
      setScreen('PLAYING');
      resetTicketState(nextTicket, true);
    },
    [resetTicketState]
  );

  // Find next ticket sequentially for smooth progression
  const nextTicket = useMemo(() => {
    const idx = LEVEL_TICKETS.findIndex((t) => t.id === ticket.id);
    if (idx === -1 || idx + 1 >= LEVEL_TICKETS.length) return null;
    return LEVEL_TICKETS[idx + 1];
  }, [ticket.id]);

  // Block placement helpers (both Click-to-Snap and Drag-and-Drop)
  const placedBlockIds = useMemo(
    () => new Set(slots.filter((b): b is ScratchBlock => b !== null).map((b) => b.id)),
    [slots]
  );

  const handleSnapBlock = useCallback(
    (block: ScratchBlock) => {
      if (simStatus === 'running' || simStatus === 'paused') return;
      if (placedBlockIds.has(block.id)) return;

      setSlots((prev) => {
        const next = [...prev];
        let target = selectedSlotIdx;
        if (target < 0 || target >= next.length || next[target] !== null) {
          target = next.findIndex((s) => s === null);
        }
        if (target === -1) {
          // If all slots full, replace currently selected slot cleanly
          target = clampIndex(selectedSlotIdx, next.length);
        }
        next[target] = block;
        const nextOpen = next.findIndex((s) => s === null);
        setSelectedSlotIdx(nextOpen === -1 ? target : nextOpen);
        return next;
      });
      sfx.playSnap();
      if (simStatus === 'failed' || simStatus === 'passed') {
        setSimStatus('idle');
        setCompletedSteps([]);
        setCurrentStepIdx(-1);
        setStepProgress(0);
      }
    },
    [placedBlockIds, selectedSlotIdx, simStatus]
  );

  const handleDropBlockInSlot = useCallback(
    (blockId: string, slotIdx: number) => {
      if (simStatus === 'running' || simStatus === 'paused') return;
      const block = ticket.availableBlocks.find((b) => b.id === blockId);
      if (!block) return;

      setSlots((prev) => {
        const next = prev.map((b) => (b?.id === block.id ? null : b));
        next[slotIdx] = block;
        const nextOpen = next.findIndex((s) => s === null);
        setSelectedSlotIdx(nextOpen === -1 ? slotIdx : nextOpen);
        return next;
      });
      sfx.playSnap();
      if (simStatus === 'failed' || simStatus === 'passed') {
        setSimStatus('idle');
        setCompletedSteps([]);
        setCurrentStepIdx(-1);
        setStepProgress(0);
      }
    },
    [simStatus, ticket.availableBlocks]
  );

  const handleRemoveSlot = useCallback(
    (slotIdx: number) => {
      if (simStatus === 'running' || simStatus === 'paused') return;
      setSlots((prev) => {
        const next = [...prev];
        next[slotIdx] = null;
        return next;
      });
      setSelectedSlotIdx(slotIdx);
      sfx.playRemove();
      if (simStatus === 'failed' || simStatus === 'passed') {
        setSimStatus('idle');
        setCompletedSteps([]);
        setCurrentStepIdx(-1);
        setStepProgress(0);
      }
    },
    [simStatus]
  );

  const handleMoveSlot = useCallback(
    (slotIdx: number, direction: -1 | 1) => {
      if (simStatus === 'running' || simStatus === 'paused') return;
      const target = slotIdx + direction;
      if (target < 0 || target >= slots.length) return;
      setSlots((prev) => {
        const next = [...prev];
        const tmp = next[slotIdx];
        next[slotIdx] = next[target];
        next[target] = tmp;
        return next;
      });
      sfx.playSnap();
    },
    [simStatus, slots.length]
  );

  // Run Deterministic Simulation!
  const handleRunSimulation = useCallback(() => {
    const filledCount = slots.filter(Boolean).length;
    if (filledCount === 0) {
      sfx.playFalsePositiveBonk();
      const msg = 'Snap at least one defense block into your pipeline before running the simulation.';
      setCaptionText(msg);
      if (audioService.getState().autoRead) {
        audioService.speakText(msg, 'sim-caption-box');
      }
      return;
    }

    audioService.stop();
    const result = evaluatePipeline(ticket, slots);
    setSimResult(result);
    setCompletedSteps([]);
    setCurrentStepIdx(0);
    setStepProgress(0);
    stepElapsedRef.current = 0;
    stepSoundFiredRef.current = -1;
    setSimStatus('running');
    setShowVictoryModal(false);

    if (result.steps[0]) {
      setCaptionText(`Testing 1/${result.steps.length}: ${result.steps[0].testCase.label}`);
      sfx.playPacketLaunch();
    }
  }, [slots, ticket]);

  // Finish simulation & narrate coaching summary
  const finishSimulation = useCallback(
    (result: SimulationResult) => {
      setCurrentStepIdx(-1);
      setStepProgress(0);
      setCompletedSteps(result.steps);

      if (result.passed) {
        setSimStatus('passed');
        sfx.playVictoryFanfare();
        const passMsg = NARRATION_CLIPS[result.summaryClipId]?.text ?? 'All traffic handled safely!';
        setCaptionText(passMsg);
        setCompletedIds((prev) =>
          prev.includes(ticket.id) ? prev : [...prev, ticket.id]
        );
        if (audioService.getState().autoRead) {
          audioService.speak(result.summaryClipId);
        }
        window.setTimeout(() => {
          setShowVictoryModal(true);
        }, 700);
      } else {
        setSimStatus('failed');
        const failMsg =
          NARRATION_CLIPS[result.summaryClipId]?.text ??
          'A breach or false positive happened! Swap your defense blocks and try again.';
        setCaptionText(failMsg);
        if (audioService.getState().autoRead) {
          audioService.speak(result.summaryClipId);
        }
      }
    },
    [ticket.id]
  );

  // Step-by-step simulation runner loop (supports Pause, Resume, and Manual Step!)
  useEffect(() => {
    if (simStatus !== 'running' || !simResult || currentStepIdx < 0) return;

    const activeStep = simResult.steps[currentStepIdx];
    if (!activeStep) {
      finishSimulation(simResult);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      if (simStatusRef.current !== 'running') return;
      const dtMs = Math.min(now - lastTs, 50);
      lastTs = now;
      stepElapsedRef.current += dtMs;

      const prog = Math.min(1, stepElapsedRef.current / STEP_DURATION_MS);
      setStepProgress(prog);

      const impactMoment =
        activeStep.outcome === 'blocked' || activeStep.outcome === 'false_positive'
          ? 0.46
          : 0.72;

      if (prog >= impactMoment && stepSoundFiredRef.current !== currentStepIdx) {
        stepSoundFiredRef.current = currentStepIdx;
        setCaptionText(activeStep.caption);
        if (activeStep.outcome === 'blocked') sfx.playBlockedShield();
        else if (activeStep.outcome === 'allowed') sfx.playAllowedChime();
        else if (activeStep.outcome === 'false_positive') sfx.playFalsePositiveBonk();
        else sfx.playBreachAlert();
      }

      if (prog >= 1) {
        setCompletedSteps((prev) => [...prev, activeStep]);
        const nextIdx = currentStepIdx + 1;
        if (nextIdx >= simResult.steps.length) {
          finishSimulation(simResult);
        } else {
          stepElapsedRef.current = 0;
          setCurrentStepIdx(nextIdx);
          setStepProgress(0);
          setCaptionText(
            `Testing ${nextIdx + 1}/${simResult.steps.length}: ${simResult.steps[nextIdx].testCase.label}`
          );
          sfx.playPacketLaunch();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [simStatus, simResult, currentStepIdx, finishSimulation]);

  // Manual Step Next while running or paused
  const handleStepNext = useCallback(() => {
    if (!simResult || currentStepIdx < 0) return;
    const activeStep = simResult.steps[currentStepIdx];
    if (!activeStep) return;

    sfx.playClick();
    setCompletedSteps((prev) =>
      prev.some((s) => s.stepIndex === activeStep.stepIndex)
        ? prev
        : [...prev, activeStep]
    );
    const nextIdx = currentStepIdx + 1;
    if (nextIdx >= simResult.steps.length) {
      finishSimulation(simResult);
    } else {
      stepElapsedRef.current = 0;
      stepSoundFiredRef.current = -1;
      setCurrentStepIdx(nextIdx);
      setStepProgress(0);
      setCaptionText(
        `Testing ${nextIdx + 1}/${simResult.steps.length}: ${simResult.steps[nextIdx].testCase.label}`
      );
      sfx.playPacketLaunch();
    }
  }, [currentStepIdx, finishSimulation, simResult]);

  // Progressive 2-Tier Spoken Hint System
  const handleHint = useCallback(() => {
    sfx.playClick();
    const hints = ticket.hintClipIds;
    if (!hints.length) return;
    const clipId = hints[hintIndex % hints.length];
    const clip = NARRATION_CLIPS[clipId];
    if (clip) {
      setCaptionText(clip.text);
      audioService.speak(clipId);
    }
    setHintIndex((prev) => prev + 1);
  }, [hintIndex, ticket.hintClipIds]);

  const handleReset = useCallback(() => {
    sfx.playRemove();
    resetTicketState(ticket, false);
  }, [resetTicketState, ticket]);

  // Keyboard shortcuts during gameplay (Space = Run/Pause, H = Hint, R = Reset, Esc = Map)
  useEffect(() => {
    if (screen !== 'PLAYING' || activeAcronym || helpOpen || showVictoryModal) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;

      if (e.key === ' ') {
        e.preventDefault();
        if (simStatus === 'running') setSimStatus('paused');
        else if (simStatus === 'paused') setSimStatus('running');
        else handleRunSimulation();
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        handleHint();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'Escape') {
        audioService.stop();
        setScreen('CAMPAIGN_MAP');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    screen,
    activeAcronym,
    helpOpen,
    showVictoryModal,
    simStatus,
    handleRunSimulation,
    handleHint,
    handleReset,
  ]);

  const handleToggleSfx = () => {
    const nextMuted = !sfxMuted;
    setSfxMuted(nextMuted);
    sfx.setMuted(nextMuted);
    if (!nextMuted) sfx.playClick();
  };

  // Start button on Title Screen launches featured AI Receptionist (Obj 2.6) or first uncompleted ticket
  const handleStartFromTitle = useCallback(() => {
    const featured = getTicketById('w2_obj2_6_ai_receptionist');
    const nextUnfinished =
      completedIds.length > 0
        ? LEVEL_TICKETS.find((t) => !completedIds.includes(t.id)) ?? featured
        : featured;
    openTicket(nextUnfinished);
  }, [completedIds, openTicket]);

  const activeStep: SimulationStepEvent | null =
    simResult && currentStepIdx >= 0 ? simResult.steps[currentStepIdx] ?? null : null;

  const highlightedBlockIds = activeStep?.matchedBlockIds ?? [];
  const isSimBusy = simStatus === 'running' || simStatus === 'paused';
  const isCaptionGlowing = audioState.activeHighlightId === 'sim-caption-box';

  if (screen === 'TITLE_MENU') {
    return (
      <TitleScreen
        completedCount={completedIds.length}
        totalCount={LEVEL_TICKETS.length}
        onStartFeatured={handleStartFromTitle}
        onOpenCampaignMap={() => setScreen('CAMPAIGN_MAP')}
      />
    );
  }

  if (screen === 'CAMPAIGN_MAP') {
    return (
      <>
        <CampaignMap
          completedTicketIds={completedIds}
          onSelectTicket={openTicket}
          onBackToTitle={() => {
            audioService.stop();
            setScreen('TITLE_MENU');
          }}
          onOpenGlossary={() => setHelpOpen(true)}
        />
        <GlossaryDirectoryModal
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F9] text-slate-900">
      {/* TOP BAR */}
      <TopBar
        ticket={ticket}
        completedCount={completedIds.length}
        totalCount={LEVEL_TICKETS.length}
        textScale={textScale}
        onChangeTextScale={setTextScale}
        audioState={audioState}
        sfxMuted={sfxMuted}
        onToggleSfxMute={handleToggleSfx}
        onOpenCampaignMap={() => {
          audioService.stop();
          setScreen('CAMPAIGN_MAP');
        }}
        onOpenHelpGlossary={() => setHelpOpen(true)}
        onPlayBriefing={() => audioService.speak(ticket.briefingClipId)}
      />

      {/* 3-PANE SCRATCH WORKBENCH */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* PANE 1: BLOCK PALETTE */}
        <div className="lg:col-span-3 flex flex-col">
          <BlockPalette
            blocks={ticket.availableBlocks}
            placedBlockIds={placedBlockIds}
            disabled={isSimBusy}
            onSnapBlock={handleSnapBlock}
            onSelectAcronym={setActiveAcronym}
          />
        </div>

        {/* PANE 2: WORKSPACE */}
        <div className="lg:col-span-4 flex flex-col">
          <Workspace
            ticket={ticket}
            slots={slots}
            selectedSlotIndex={selectedSlotIdx}
            activeHighlightId={audioState.activeHighlightId}
            highlightedBlockIds={highlightedBlockIds}
            disabled={isSimBusy}
            onSelectSlot={setSelectedSlotIdx}
            onDropBlockInSlot={handleDropBlockInSlot}
            onRemoveSlot={handleRemoveSlot}
            onMoveSlot={handleMoveSlot}
            onSelectAcronym={setActiveAcronym}
            onSpeakBriefing={() => audioService.speak(ticket.briefingClipId)}
          />
        </div>

        {/* PANE 3: PIXEL STAGE + SIMULATION LOG / READ-ALONG CAPTION */}
        <section
          aria-label="Pixel Stage and Simulation Log"
          className="flex flex-col gap-4 rounded-xl border-2 border-slate-200 bg-white p-4 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                3. Live Pixel Stage
              </h2>
              <p className="text-xs font-semibold text-slate-500 tabular-nums">
                {ticket.testCases.length} Test Scenarios · Target: {ticket.stageTargetName}
              </p>
            </div>
            {simStatus !== 'idle' && (
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold ${
                  simStatus === 'passed'
                    ? 'text-emerald-700'
                    : simStatus === 'failed'
                      ? 'text-rose-700'
                      : 'text-indigo-700'
                }`}
              >
                {simStatus === 'passed' && (
                  <>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>All Clear</span>
                  </>
                )}
                {simStatus === 'failed' && (
                  <>
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    <span>Replay Complete — Adjust Blocks</span>
                  </>
                )}
                {(simStatus === 'running' || simStatus === 'paused') && (
                  <span>
                    Step {Math.max(1, currentStepIdx + 1)}/{ticket.testCases.length}
                  </span>
                )}
              </span>
            )}
          </div>

          {/* 16-bit Crisp Pixel Art Canvas */}
          <PixelStage
            theme={ticket.stageTheme}
            targetName={ticket.stageTargetName}
            placedBlocks={slots}
            activeStep={activeStep}
            stepProgress={stepProgress}
            simStatus={simStatus}
          />

          {/* Read-Along Caption & Coaching Box */}
          <div
            id="sim-caption-box"
            aria-live="polite"
            className={`rounded-xl border-2 p-4 transition-all duration-200 ${
              isCaptionGlowing
                ? 'border-amber-500 bg-amber-50/80 ring-4 ring-amber-200'
                : simStatus === 'failed'
                  ? 'border-rose-300 bg-rose-50/60'
                  : simStatus === 'passed'
                    ? 'border-emerald-400 bg-emerald-50/70'
                    : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-600">
                Read-Along Caption
              </p>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  audioService.speakText(captionText, 'sim-caption-box');
                }}
                aria-label="Read caption aloud"
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <Volume2 className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                <span>Speak</span>
              </button>
            </div>
            <p className="mt-1.5 text-base leading-relaxed font-medium text-slate-900">
              <RichAcronymText
                text={captionText}
                onSelectAcronym={setActiveAcronym}
              />
            </p>
          </div>

          {/* Step-by-Step Traffic Log (Dual-Coded: Icon + Explicit Text Label) */}
          <div className="flex-1 overflow-y-auto">
            <p className="mb-2 text-xs font-bold text-slate-500">
              Incoming Traffic Checklist
            </p>
            <ul className="space-y-2">
              {ticket.testCases.map((tc, idx) => {
                const doneStep = completedSteps.find((s) => s.stepIndex === idx);
                const isRunningNow = currentStepIdx === idx && isSimBusy;

                return (
                  <li
                    key={tc.id}
                    className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      isRunningNow
                        ? 'border-indigo-500 bg-indigo-50'
                        : doneStep?.outcome === 'blocked' ||
                            doneStep?.outcome === 'allowed'
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : doneStep?.outcome === 'breach' ||
                              doneStep?.outcome === 'false_positive'
                            ? 'border-rose-300 bg-rose-50/60'
                            : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 leading-snug">
                        {idx + 1}. {tc.label}
                      </p>
                      <p className="text-xs text-slate-500">
                        {tc.isMalicious ? 'Threat / Risk Event' : 'Benign / Authorized'}
                      </p>
                    </div>

                    <div className="shrink-0 text-right font-mono text-xs font-bold whitespace-nowrap">
                      {isRunningNow ? (
                        <span className="text-indigo-700">Testing...</span>
                      ) : doneStep?.outcome === 'blocked' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          Blocked
                        </span>
                      ) : doneStep?.outcome === 'allowed' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Allowed
                        </span>
                      ) : doneStep?.outcome === 'false_positive' ? (
                        <span className="inline-flex items-center gap-1 text-amber-800">
                          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                          False Positive
                        </span>
                      ) : doneStep?.outcome === 'breach' ? (
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                          Breach
                        </span>
                      ) : (
                        <span className="text-slate-400">Queued</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      {/* BOTTOM ACTION BAR */}
      <footer className="border-t-2 border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {!isSimBusy ? (
              <button
                type="button"
                onClick={handleRunSimulation}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-700 px-6 py-2.5 font-display text-base font-extrabold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>Run Simulation</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSimStatus((s) => (s === 'running' ? 'paused' : 'running'));
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 font-display text-base font-extrabold text-slate-950 hover:bg-amber-300 whitespace-nowrap"
                >
                  {simStatus === 'running' ? (
                    <>
                      <Pause className="h-5 w-5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStepNext}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                  <span>Step Next</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleHint}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-900 hover:bg-indigo-100 whitespace-nowrap"
            >
              <HelpCircle className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <span>
                Hint (TTS) {hintIndex > 0 ? `· ${Math.min(hintIndex, ticket.hintClipIds.length)}/${ticket.hintClipIds.length}` : ''}
              </span>
            </button>
          </div>

          <p className="hidden font-mono text-xs text-slate-500 xl:block">
            Space Run / Pause · H Spoken Hint · R Reset · Click any acronym for analogy
          </p>
        </div>
      </footer>

      {/* Popovers & Modals */}
      <GlossaryPopover
        entry={activeAcronym}
        isSpeakingThis={
          Boolean(activeAcronym) &&
          audioState.isSpeaking &&
          audioState.activeClipId === activeAcronym?.ttsClipId
        }
        onClose={() => setActiveAcronym(null)}
      />

      <GlossaryDirectoryModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
      />

      {showVictoryModal && (
        <TicketCompleteModal
          ticket={ticket}
          nextTicket={nextTicket}
          onNextTicket={() => {
            if (nextTicket) openTicket(nextTicket);
          }}
          onReplayTicket={() => {
            setShowVictoryModal(false);
            resetTicketState(ticket, false);
          }}
          onOpenCampaignMap={() => {
            setShowVictoryModal(false);
            audioService.stop();
            setScreen('CAMPAIGN_MAP');
          }}
          onSelectAcronym={setActiveAcronym}
        />
      )}
    </div>
  );
}

function clampIndex(idx: number, len: number): number {
  if (len <= 0) return 0;
  return Math.max(0, Math.min(idx, len - 1));
}
