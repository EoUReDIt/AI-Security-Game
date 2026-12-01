import {
  LevelTicket,
  ScratchBlock,
  SimulationResult,
  SimulationStepEvent,
} from '../types/game';

/**
 * Pure deterministic simulation evaluator.
 * Evaluates snapped Scratch blocks against each test case in the LevelTicket
 * with zero randomness, producing clear step-by-step animation & coaching events.
 */
export function evaluatePipeline(
  ticket: LevelTicket,
  slots: (ScratchBlock | null)[]
): SimulationResult {
  const activeBlocks = slots.filter((b): b is ScratchBlock => b !== null);
  const effectTags = new Set(activeBlocks.map((b) => b.effectTag));
  const conditionTags = new Set(
    activeBlocks.map((b) => b.conditionTag).filter((t): t is string => Boolean(t))
  );

  const hasGlobalOverblocker = activeBlocks.some((b) => b.causesFalsePositive);

  const steps: SimulationStepEvent[] = [];
  let firstFailReasonTag: string | undefined;
  let firstFailClipId: string | undefined;

  for (let i = 0; i < ticket.testCases.length; i++) {
    const tc = ticket.testCases[i];

    if (!tc.isMalicious) {
      // Check 1: Did the player place a blanket "Block Everything" trap?
      if (hasGlobalOverblocker) {
        const blocker = activeBlocks.find((b) => b.causesFalsePositive)!;
        const failClip = ticket.failHintClipIds['false_positive'] ?? ticket.briefingClipId;
        if (!firstFailClipId) {
          firstFailReasonTag = 'false_positive';
          firstFailClipId = failClip;
        }
        steps.push({
          stepIndex: i,
          testCase: tc,
          outcome: 'false_positive',
          matchedBlockIds: [blocker.id],
          caption: tc.falsePositiveCaption,
          failHintClipId: failClip,
        });
        continue;
      }

      // Check 2: Conditional SOAR false-positive check (e.g., locking out Maya on 1 typo)
      const triggeredBroad =
        tc.tripsBroadTriggerTag && conditionTags.has(tc.tripsBroadTriggerTag);
      const hasUnscopedLock = activeBlocks.some(
        (b) =>
          b.requiresSafeTriggerTag &&
          !conditionTags.has(b.requiresSafeTriggerTag)
      );

      if (
        (triggeredBroad && activeBlocks.some((b) => b.category === 'response')) ||
        (tc.tripsBroadTriggerTag && hasUnscopedLock)
      ) {
        const culprit =
          activeBlocks.find((b) => b.conditionTag === tc.tripsBroadTriggerTag) ??
          activeBlocks.find((b) => Boolean(b.requiresSafeTriggerTag));
        const failClip = ticket.failHintClipIds['false_positive'] ?? ticket.briefingClipId;
        if (!firstFailClipId) {
          firstFailReasonTag = 'false_positive';
          firstFailClipId = failClip;
        }
        steps.push({
          stepIndex: i,
          testCase: tc,
          outcome: 'false_positive',
          matchedBlockIds: culprit ? [culprit.id] : [],
          caption: tc.falsePositiveCaption,
          failHintClipId: failClip,
        });
        continue;
      }

      // Benign traffic passed smoothly!
      steps.push({
        stepIndex: i,
        testCase: tc,
        outcome: 'allowed',
        matchedBlockIds: [],
        caption: tc.allowedCaption,
      });
      continue;
    }

    // Malicious threat evaluation
    const missingEffects = tc.requiredEffects.filter((req) => !effectTags.has(req));

    if (missingEffects.length === 0) {
      const matchedBlocks = activeBlocks
        .filter((b) => tc.requiredEffects.includes(b.effectTag))
        .map((b) => b.id);
      steps.push({
        stepIndex: i,
        testCase: tc,
        outcome: 'blocked',
        matchedBlockIds: matchedBlocks,
        caption: tc.blockedCaption,
      });
    } else {
      // Pick the most helpful specific coaching hint clip for the missing effect
      let failClip = ticket.failHintClipIds[tc.threatTag];

      // Smart granular hints for multi-block puzzles
      if (
        tc.threatTag === 'tamper_crate' &&
        effectTags.has('detect_tamper') &&
        !effectTags.has('quarantine_tamper') &&
        ticket.failHintClipIds['missing_quarantine']
      ) {
        failClip = ticket.failHintClipIds['missing_quarantine'];
      } else if (
        tc.threatTag === 'brute_force' &&
        effectTags.has('lock_account') &&
        !effectTags.has('send_siem_alert') &&
        ticket.failHintClipIds['missing_siem']
      ) {
        failClip = ticket.failHintClipIds['missing_siem'];
      }

      failClip = failClip ?? ticket.briefingClipId;

      if (!firstFailClipId) {
        firstFailReasonTag = tc.threatTag;
        firstFailClipId = failClip;
      }

      steps.push({
        stepIndex: i,
        testCase: tc,
        outcome: 'breach',
        matchedBlockIds: [],
        caption: tc.breachCaption,
        failHintClipId: failClip,
        breachVisual: tc.breachVisual,
      });
    }
  }

  const passed = steps.every(
    (s) => s.outcome === 'blocked' || s.outcome === 'allowed'
  );

  return {
    passed,
    steps,
    summaryClipId: passed ? ticket.passClipId : firstFailClipId ?? ticket.briefingClipId,
    failedReasonTag: firstFailReasonTag,
  };
}
