# PixelGuard: SY0-801

A web-first, Scratch-inspired educational strategy and puzzle game built for mastering **CompTIA Security+ (`SY0-801` / V8)**. Players snap visual defense blocks together to protect a live 16-bit pixel-art security network across all five official exam domains.

Designed specifically for **ADHD learners**, **older learners**, and **visual learners**—with zero countdown timers, zero failure punishment, audio-first narration, and spatial cause-and-effect replays.

---

## Key Features

- **3-Pane Scratch Workbench**
  - **1. Defense Block Palette:** Dual-coded blocks grouped into `Triggers`, `Controls`, and `Responses` (distinct icons, interlocking notch silhouettes, labels, and colors—never color alone).
  - **2. Defense Pipeline Workspace:** Supports both drag-and-drop and accessible click-to-snap / keyboard selection, plus slot reordering (`Up` / `Down`) and instant block swapping.
  - **3. Live 16-Bit Pixel Stage & Read-Along Log:** Crisp `320×180` integer-scaled HTML5 `<canvas>` rendering all 5 themed worlds, active defense barriers, animated packets/visitors, shield pulses, false-positive reactions, and humorous breach replays.
- **Accessibility & Ergonomics**
  - **Hybrid Rendering:** Crisp 16-bit pixel art on the stage paired with high-contrast, dyslexia-friendly UI typography (`Atkinson Hyperlegible`, `Outfit`, `JetBrains Mono`).
  - **Live Text Scaling:** One-click `100% / 125% / 150%` root scale toggle in the Top Bar.
  - **Self-Paced Controls:** No timers or Game Over screens. Pause, Resume, or Step through simulations packet-by-packet.
  - **Clickable Acronym Popovers:** CompTIA acronyms (`PII`, `DLP`, `SOAR`, `SIEM`, `DMZ`, `MFA`, `PKI`, `SHA-256`, `RBAC`, `WAF`, etc.) render as clickable chips displaying a 1-sentence plain-English analogy and a **Speak** button, backed by a searchable full glossary modal.
  - **Reduced Motion:** Respects `prefers-reduced-motion` for screen shake and transitions.
- **Audiobook-Ready Narration Engine**
  - Decoupled `AudioNarrationService` with `Play / Pause`, `Replay`, `Auto-Read`, speed control (`0.85x`, `1.0x`, `1.25x`, `1.5x`), and soft read-along glow highlighting.
  - Plays pre-rendered `.mp3` / `.ogg` files when `audioUrl` is provided on a `NarrationClip`, falling back seamlessly to the browser Web Speech API (`speechSynthesis`).
  - Includes a procedural 16-bit Web Audio SFX synthesizer with a Top Bar mute toggle.

---

## `SY0-801` Campaign Map (5 Worlds · 10 Playable Shifts)

| World | Domain (Exam Weight) | Playable Micro-Tickets |
| :--- | :--- | :--- |
| **1. Gatehouse** | **D1: General Security Concepts** (16%) | `Obj 1.2` The Tampered Crate · `Obj 1.4` The Sealed Dispatch |
| **2. Watchtower** | **D2: Threats, Vulns & Attacks** (24%) | `Obj 2.6` **The AI Receptionist** *(Featured)* · `Obj 2.2` The Lobby USB & Phish |
| **3. Blueprint** | **D3: Security Architecture** (19%) | `Obj 3.1` The Public Web Bastion · `Obj 3.4` The Floodproof Vault |
| **4. SOC Command** | **D4: Security Operations** (27%) | `Obj 4.8` **SOAR Login Guard** *(Featured)* · `Obj 4.6` The Ransomware Triage |
| **5. Ledger** | **D5: Program Mgmt & Oversight** (14%) | `Obj 5.2` The Executive Risk Desk · `Obj 5.4` The Vendor Audit |

All shifts are unlocked directly from the Campaign Map so learners can either progress sequentially or jump straight to specific `SY0-801` exam objectives.

---

## Keyboard Shortcuts

- **Title Screen:** `Enter` or `Space` to start shift
- **During Gameplay:**
  - `Space` — Run, Pause, or Resume simulation
  - `H` — Trigger progressive 2-tier spoken hint
  - `R` — Reset current defense slots
  - `Esc` — Close open modal/popover or return to Campaign Map
  - `Tab` / `Enter` — Focus and click-to-snap defense blocks without mouse dragging

---

## Project Structure

```text
/
├── index.html                  # Fonts (Atkinson Hyperlegible, Outfit, JetBrains Mono) & metadata
├── metadata.json               # App name and capabilities
├── package.json                # Scripts & dependencies
├── src/
│   ├── App.tsx                 # Game shell state machine, 3-pane layout, simulation playback loop
│   ├── index.css               # Tailwind v4 theme variables & reduced-motion rules
│   ├── types/
│   │   └── game.ts             # LevelTicket, ScratchBlock, PacketOrEvent, NarrationClip contracts
│   ├── data/
│   │   ├── acronyms.ts         # 21 CompTIA SY0-801 glossary terms with analogies & TTS clip IDs
│   │   ├── narration.ts        # <=25-word narration chunks (ready for audioUrl hookup)
│   │   └── levels.ts           # 5 Worlds and 10 declarative LevelTicket definitions
│   ├── engine/
│   │   ├── evaluator.ts        # Pure deterministic simulation evaluator (incl. SOAR IF->THEN logic)
│   │   ├── audioService.ts     # AudioNarrationService (pre-rendered audio + Web Speech fallback)
│   │   └── sfx.ts              # Procedural 16-bit Web Audio API sound effects
│   ├── components/
│   │   ├── TitleScreen.tsx     # Full-viewport key-art title screen with SVG crest lockup
│   │   ├── CampaignMap.tsx     # 5-World SY0-801 selector with cleared progress tracking
│   │   ├── TopBar.tsx          # World switcher, 100/125/150% text scale, TTS bar, SFX & Glossary
│   │   ├── BlockPalette.tsx    # Pane 1: Categorized defense blocks
│   │   ├── Workspace.tsx       # Pane 2: Briefing card + interlocking defense slots
│   │   ├── ScratchBlockCard.tsx# Dual-coded Scratch block with notch connectors & block TTS
│   │   ├── PixelStage.tsx      # Pane 3: 60fps 320x180 crisp HTML5 pixel-art canvas
│   │   ├── AcronymChip.tsx     # Clickable acronym chip + auto-parser for prose
│   │   ├── GlossaryPopover.tsx # Acronym analogy popover & searchable full glossary modal
│   │   └── TicketCompleteModal.tsx # Post-ticket takeaway & next-shift navigation
│   └── assets/images/          # Generated 16-bit title backdrop & emblem badge
```

---

## Development & Build

```bash
# Install dependencies
npm install

# Run local dev server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build production bundle
npm run build
```

---

## Plugging In Pre-Rendered Audiobook TTS Clips

1. Place generated `.mp3` or `.ogg` clips in `public/audio/` (or `src/assets/audio/`).
2. Add an `audioUrl` field to the matching entry in `src/data/narration.ts`:
   ```ts
   w2_t1_brief: {
     id: 'w2_t1_brief',
     text: 'Visitors chat with our pixel AI Receptionist. Stop prompt injections and PII payroll leaks while still answering helpful lobby questions.',
     audioUrl: '/audio/w2_t1_brief.mp3',
     highlightTargetId: 'briefing-card',
   },
   ```
3. `AudioNarrationService` automatically plays `audioUrl` at the learner's selected playback rate (`0.85x–1.5x`) and falls back to Web Speech API if an audio file is missing or fails to load.
