# Engineering Handoff: PixelGuard: SY0-801

**Last Updated:** 2026-12-01  
**Build & Type-Check Status:** Passing (`vite build` + `tsc --noEmit` clean, zero warnings/errors)  
**Runtime Architecture:** 100% client-side React 19 + TypeScript + Tailwind CSS v4 + HTML5 `<canvas>` (zero backend required for MVP)

---

## 1. Milestone Completion Summary

| Milestone | Spec Goal | Current Status | Notes |
| :--- | :--- | :--- | :--- |
| **M1: Core Engine & Accessible Shell** | Deterministic evaluator, `AudioNarrationService`, 3-pane layout, keyboard snapping, `100/125/150%` text scaling, Acronym Popovers | **Complete** | Implemented across `src/engine/`, `src/components/`, and `src/App.tsx`. |
| **M2: Vertical Slice (`World 2 — Obj 2.6: The AI Receptionist`)** | Pixel lobby + Receptionist Bot + 4 blocks (`Input Sanitizer`, `PII Output Filter`, `Block All Chat`, `Allow Direct DB Access`) + breach & false-positive replays | **Complete** | Featured default launch shift (`w2_obj2_6_ai_receptionist`) with custom payroll-bill confetti breach replay and angry visitor false-positive animation. |
| **M3: Second Vertical Slice (`World 4 — Obj 4.8: SOAR Login Guard`)** | Conditional `IF -> THEN` playbook evaluation | **Complete** | Featured shift (`w4_obj4_8_soar_login_guard`) validates `conditionTag` (`brute_force_5` vs `single_typo_1`) against `requiresSafeTriggerTag` so single-typo employees are not locked out. |
| **M4: Content Expansion & Custom TTS Hookup** | 3–5 micro-tickets per world + pre-rendered `.mp3/.ogg` audio clips | **In Progress (Foundation Done)** | All **5 Worlds** are live with **2 micro-tickets each (10 total)**. `AudioNarrationService` is wired for `audioUrl` playback; custom audiobook `.mp3/.ogg` files still need to be recorded/generated and linked. |

---

## 2. Core Architecture & Contracts

### Game State Machine (`src/App.tsx`)
- Screens: `'TITLE_MENU' | 'CAMPAIGN_MAP' | 'PLAYING'` (with `TicketCompleteModal` overlay on pass).
- Simulation states: `'idle' | 'running' | 'paused' | 'passed' | 'failed'`.
- Persistence (`localStorage`):
  - `pixelguard_sy0801_completed_v1` — JSON array of cleared `LevelTicket.id` strings.
  - `pixelguard_sy0801_textscale_v1` — `'100' | '125' | '150'` applied to `document.documentElement.style.fontSize`.

### Deterministic Evaluator (`src/engine/evaluator.ts`)
`evaluatePipeline(ticket, slots)` is a pure function with zero side effects or randomness:
1. **Global Over-Blocker Check:** If `!tc.isMalicious` and any placed block has `causesFalsePositive: true` (e.g., `Block All Chat`, `Reject All Deliveries`), returns `outcome: 'false_positive'`.
2. **Conditional SOAR Trigger Check:** If a benign test case defines `tripsBroadTriggerTag` (e.g., Maya's 1 typo in `w4_obj4_8_soar_login_guard`), placing either the overly sensitive trigger (`conditionTag: 'single_typo_1'`) with a response block OR placing a response block with `requiresSafeTriggerTag` without its matching safe trigger returns `outcome: 'false_positive'`.
3. **Threat Neutralization Check:** If `tc.isMalicious`, every tag in `tc.requiredEffects` must exist in the placed blocks' `effectTag` set to return `outcome: 'blocked'`; otherwise returns `outcome: 'breach'` along with targeted coaching hints (`failHintClipIds`).

### Pixel Stage Renderer (`src/components/PixelStage.tsx`)
- Runs an isolated 60fps `requestAnimationFrame` loop reading React props via `propsRef` so state updates never restart or tear down the loop.
- Frame delta is clamped (`Math.min(Math.max(rawDt, 0.001), 0.05)`).
- Logical canvas resolution is `320×180` with `ctx.imageSmoothingEnabled = false` and CSS `imageRendering: 'pixelated'`.
- Supports 5 distinct pixel-art worlds (`gatehouse`, `watchtower`, `blueprint`, `soc_command`, `ledger`), 9 sprite types (`visitor`, `ai_prompt`, `crate`, `email`, `usb`, `login_burst`, `packet`, `backup`, `policy_scroll`), dynamic center barrier rendering based on snapped blocks, and 8 breach visuals (`payroll_leak`, `crate_shatter`, `usb_virus`, `server_smoke`, `login_flood`, `ransom_lock`, `budget_drain`, `data_siphon`).

### Audio & Audiobook Narration (`src/engine/audioService.ts` & `src/engine/sfx.ts`)
- `audioService` implements the exact `AudioNarrationService` interface (`speak`, `speakText`, `pause`, `resume`, `stop`, `replay`, `setRate`, `setAutoRead`, `getState`, `subscribe`).
- Resolution order:
  1. Checks `NARRATION_CLIPS[clipId]` in `src/data/narration.ts`.
  2. Falls back to dynamic lookup against `ACRONYMS` (`ttsClipId`) in `src/data/acronyms.ts`.
  3. If `clip.audioUrl` is present, creates `new Audio(clip.audioUrl)` with `playbackRate = state.rate`.
  4. On missing `audioUrl` or audio load error, falls back to `window.speechSynthesis` (with a safety timeout guard so read-along highlights never stall in browsers where `onend` does not fire).
- `sfx` (`src/engine/sfx.ts`) synthesizes lightweight 16-bit Web Audio cues (snap, remove, shield block, friendly chime, false-positive bonk, breach alert, victory fanfare) and respects the Top Bar mute toggle.

### Automatic Acronym Detection (`src/components/AcronymChip.tsx`)
- `RichAcronymText` splits prose on `ACRONYM_PATTERN` and automatically wraps matched terms in clickable `<AcronymChip>` buttons.
- **Important when adding new acronyms:** Add the entry to `ACRONYMS` in `src/data/acronyms.ts` **and** add the token to `ACRONYM_PATTERN` in `src/components/AcronymChip.tsx` (put longer/hyphenated terms like `SHA-256` before shorter prefixes).

---

## 3. Visual Assets Inventory

Generated assets are stored under `src/assets/images/` and copied automatically into `dist/src/assets` during production builds by the `copy-unbundled-src-assets` plugin in `vite.config.ts`:
- `/src/assets/images/pixelguard_title_backdrop_1796147978101.jpg` — Title screen 16-bit citadel backdrop (`src/components/TitleScreen.tsx`).
- `/src/assets/images/pixelguard_emblem_badge_1796147977605.jpg` — Title screen shield crest badge (`src/components/TitleScreen.tsx`).

Both `<img>` elements include `referrerPolicy="no-referrer"` and clean fallback containers on load error.

---

## 4. How to Extend Content (Step-by-Step)

### Adding a New Level Ticket
1. **Add narration clips** in `src/data/narration.ts` (keep every clip **≤ 25 words**):
   - `<prefix>_brief`, `<prefix>_pass`, `<prefix>_fail_<threatTag>`, `<prefix>_fail_fp`, `<prefix>_hint_1`, `<prefix>_hint_2`.
2. **Add the `LevelTicket`** object to `LEVEL_TICKETS` in `src/data/levels.ts`:
   - Set `worldId` (`1..5`), `domain` (`1..5`), `objectiveCode`, `stageTheme`, `maxSlots` (`2–4`), `availableBlocks`, and `testCases` (`3–5` items mixing benign and malicious traffic).
3. **Test edge cases:** Verify passing with the intended blocks, failing with each missing effect (checking specific `failHintClipIds`), and triggering a false positive with the over-blocking trap.

### Wiring Custom Audiobook `.mp3` / `.ogg` Files
1. Export clips matching clip IDs in `src/data/narration.ts` (and optionally acronym clip IDs `acr_*` from `src/data/acronyms.ts`).
2. Host them in `public/audio/` (Vite serves `public/*` at `/audio/<id>.mp3`).
3. Populate `audioUrl: '/audio/<id>.mp3'` on each `NarrationClip` in `src/data/narration.ts`. No changes to `App.tsx` or gameplay components are needed.

---

## 5. Recommended Next Engineering Tasks

1. **Expand Campaign Content (Milestone 4):** Add 1–3 additional micro-tickets per world (bringing the total from 10 to 15–25 tickets) covering remaining high-weight `SY0-801` objectives (e.g., supply-chain threats, cloud IAM/federation, vulnerability scanning/CVSS triage, log correlation, BCP/DRP tabletops).
2. **Add Automated Evaluator Tests:** Add Vitest unit tests covering `evaluatePipeline()` across all 10+ tickets to guarantee every intended solution passes and every distractor/trap produces the expected breach or false-positive hint.
3. **Touch-First Drag Enhancement:** Native HTML5 Drag-and-Drop works well on desktop alongside click-to-snap (which already works great on touch/tablets). If mobile touch-dragging (in addition to tap-to-snap) becomes a priority, swap the drag handlers in `BlockPalette.tsx` and `Workspace.tsx` to `@dnd-kit/core`.
4. **Custom Audiobook Audio Pass:** Connect pre-generated `.mp3/.ogg` voiceovers in `src/data/narration.ts` and optionally preload the active ticket's clips on shift entry for zero-latency playback.
5. **External Sprite Sheets (Optional):** If custom artist PNG spritesheets are introduced later, `PixelStage.tsx` can swap `drawEntitySprite()` / `drawTargetActor()` to `ctx.drawImage()` with integer source/destination coordinates while keeping the exact same deterministic step animation contract.
