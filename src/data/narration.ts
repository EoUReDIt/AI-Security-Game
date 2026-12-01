import { NarrationClip } from '../types/game';

/**
 * Audiobook-ready Narration Dictionary.
 * Every clip is strictly <= 25 words for ADHD & older-learner cognitive clarity.
 * To hook up custom audiobook TTS audio, simply add `audioUrl: '/assets/audio/<id>.mp3'`.
 */
export const NARRATION_CLIPS: Record<string, NarrationClip> = {
  // Title & Global
  welcome_intro: {
    id: 'welcome_intro',
    text: 'Welcome to PixelGuard! Snap defense blocks together to protect the town network and master CompTIA Security+ SY0-801.',
  },

  // World 1 - Ticket 1.1: The Tampered Crate (Obj 1.2)
  w1_t1_brief: {
    id: 'w1_t1_brief',
    text: 'Delivery crates arrive at the Gatehouse. Catch tampered boxes using a detective hash seal and reject bad crates safely.',
    highlightTargetId: 'briefing-card',
  },
  w1_t1_pass: {
    id: 'w1_t1_pass',
    text: 'Great work! Your SHA-256 hash caught the one-pixel tamper, and real supplies rolled right into the storehouse.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t1_fail_tamper: {
    id: 'w1_t1_fail_tamper',
    text: 'Oops! A tampered crate slipped inside! Add a SHA-256 Hash Check to verify integrity before accepting deliveries.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t1_fail_quarantine: {
    id: 'w1_t1_fail_quarantine',
    text: 'You spotted the tamper, but did not stop it! Add Quarantine Bad Crate so altered cargo stays outside.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t1_fail_fp: {
    id: 'w1_t1_fail_fp',
    text: 'Whoa! Rejecting every delivery upset our honest merchants. Check integrity first instead of blocking all crates.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t1_hint_1: {
    id: 'w1_t1_hint_1',
    text: 'Hint: Hashing is a detective control. A single altered byte breaks the SHA-256 fingerprint immediately.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t1_hint_2: {
    id: 'w1_t1_hint_2',
    text: 'Try snapping SHA-256 Hash Check together with Quarantine Bad Crate. Leave Reject All Deliveries in the tray.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 1 - Ticket 1.2: The Sealed Dispatch (Obj 1.4)
  w1_t2_brief: {
    id: 'w1_t2_brief',
    text: 'Couriers carry secret town plans across public roads. Encrypt cargo for confidentiality and verify sender signatures with PKI.',
    highlightTargetId: 'briefing-card',
  },
  w1_t2_pass: {
    id: 'w1_t2_pass',
    text: 'Well done! AES encryption hid secrets from eavesdroppers, and PKI signatures blocked the forged royal memo.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t2_fail_eavesdrop: {
    id: 'w1_t2_fail_eavesdrop',
    text: 'A snooper read the plain-text scroll! Snap AES Encryption to scramble private dispatches in transit.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t2_fail_forgery: {
    id: 'w1_t2_fail_forgery',
    text: 'A fake courier forged the mayor name! Add Verify PKI Signature to prove sender authenticity.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t2_fail_fp: {
    id: 'w1_t2_fail_fp',
    text: 'Plain-text encoding does not hide secrets, and burning all mail stops real letters! Use AES and PKI instead.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t2_hint_1: {
    id: 'w1_t2_hint_1',
    text: 'Hint: AES protects confidentiality against snoopers. PKI digital signatures stop forgeries and prove who sent it.',
    highlightTargetId: 'sim-caption-box',
  },
  w1_t2_hint_2: {
    id: 'w1_t2_hint_2',
    text: 'Snap AES-256 Encrypt and Verify PKI Signature into your two defense slots, then run the simulation.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 2 - Ticket 2.1: The AI Receptionist (Obj 2.6 — Featured Vertical Slice!)
  w2_t1_brief: {
    id: 'w2_t1_brief',
    text: 'Visitors chat with our pixel AI Receptionist. Stop prompt injections and PII payroll leaks while still answering helpful lobby questions.',
    highlightTargetId: 'briefing-card',
  },
  w2_t1_pass: {
    id: 'w2_t1_pass',
    text: 'Brilliant defense! Your AI guardrails blocked prompt injections and redacted PII while friendly visitors got lobby directions.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t1_fail_injection: {
    id: 'w2_t1_fail_injection',
    text: 'Yikes! The sneaky prompt tricked our bot into dumping fake payroll! Add Input Sanitizer to strip override commands.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t1_fail_pii: {
    id: 'w2_t1_fail_pii',
    text: 'Uh oh! The bot accidentally repeated private employee PII in chat! Snap PII Output Filter to redact secrets.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t1_fail_fp: {
    id: 'w2_t1_fail_fp',
    text: 'Oh no! Blocking all chat turned away friendly lobby visitors! Remove Block All Chat so real guests get help.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t1_hint_1: {
    id: 'w2_t1_hint_1',
    text: 'Hint: AI security needs layered guardrails—clean incoming prompts first, then scrub private PII before replies leave.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t1_hint_2: {
    id: 'w2_t1_hint_2',
    text: 'Snap Input Sanitizer and PII Output Filter. Avoid Block All Chat and never Allow Direct DB Access.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 2 - Ticket 2.2: The Lobby USB & Phish (Obj 2.2)
  w2_t2_brief: {
    id: 'w2_t2_brief',
    text: 'Spoofed boss emails and mystery parking-lot USB drives are hitting the front desk. Block both without deleting real mail.',
    highlightTargetId: 'briefing-card',
  },
  w2_t2_pass: {
    id: 'w2_t2_pass',
    text: 'Clean triage! SPF and DKIM stopped the spoofed email, and disabling USB AutoRun stopped the rogue thumb drive.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t2_fail_phish: {
    id: 'w2_t2_fail_phish',
    text: 'A spoofed phishing invoice snuck into the inbox! Snap SPF / DKIM Check to verify real email senders.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t2_fail_usb: {
    id: 'w2_t2_fail_usb',
    text: 'Someone plugged in a dropped USB stick and launched malware! Add Block USB AutoRun to stop removable media threats.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t2_fail_fp: {
    id: 'w2_t2_fail_fp',
    text: 'Deleting all incoming mail threw away real customer orders! Use targeted email authentication instead.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t2_hint_1: {
    id: 'w2_t2_hint_1',
    text: 'Hint: Pair an email identity check with a physical endpoint rule for removable USB drives.',
    highlightTargetId: 'sim-caption-box',
  },
  w2_t2_hint_2: {
    id: 'w2_t2_hint_2',
    text: 'Snap SPF / DKIM Sender Check and Block USB AutoRun. Leave Delete All Mail out of your pipeline.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 3 - Ticket 3.1: The Public Web Bastion (Obj 3.1)
  w3_t1_brief: {
    id: 'w3_t1_brief',
    text: 'Public shoppers visit our web store, while staff access the payroll database. Isolate public traffic and require MFA inside.',
    highlightTargetId: 'briefing-card',
  },
  w3_t1_pass: {
    id: 'w3_t1_pass',
    text: 'Solid blueprint! Shoppers stay safely in the DMZ lobby, and Zero Trust MFA stopped the stolen-password intruder.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t1_fail_lateral: {
    id: 'w3_t1_fail_lateral',
    text: 'A web attacker hopped straight into the internal database! Snap DMZ Screened Subnet to isolate public web servers.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t1_fail_cred: {
    id: 'w3_t1_fail_cred',
    text: 'An intruder logged in using a leaked staff password! Add Zero Trust MFA Gate to require a second factor.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t1_fail_fp: {
    id: 'w3_t1_fail_fp',
    text: 'Unplugging external internet shut down our online store! Use a DMZ so shoppers can browse safely.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t1_hint_1: {
    id: 'w3_t1_hint_1',
    text: 'Hint: Separate public web servers from internal databases with a DMZ, and verify internal logins with MFA.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t1_hint_2: {
    id: 'w3_t1_hint_2',
    text: 'Place DMZ Screened Subnet and Zero Trust MFA Gate into the blueprint slots.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 3 - Ticket 3.2: The Floodproof Vault (Obj 3.4)
  w3_t2_brief: {
    id: 'w3_t2_brief',
    text: 'Storms cause power blinks and ransomware tries to wipe local backups. Protect availability with power failover and immutable backups.',
    highlightTargetId: 'briefing-card',
  },
  w3_t2_pass: {
    id: 'w3_t2_pass',
    text: 'Rock-solid resilience! The UPS rode through the blackout, and immutable cloud backups survived the wiper attack.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t2_fail_power: {
    id: 'w3_t2_fail_power',
    text: 'Lights flickered and the server crashed! Snap UPS Battery Failover to maintain uptime during power drops.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t2_fail_wiper: {
    id: 'w3_t2_fail_wiper',
    text: 'Ransomware erased the local backup disk! Add Immutable Cloud Backup so attackers cannot alter recovery copies.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t2_fail_fp: {
    id: 'w3_t2_fail_fp',
    text: 'Freezing all daily saves stopped normal clinic updates! Use immutable cloud backups instead of halting writes.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t2_hint_1: {
    id: 'w3_t2_hint_1',
    text: 'Hint: Availability needs both continuous electricity (UPS) and write-protected off-site backups.',
    highlightTargetId: 'sim-caption-box',
  },
  w3_t2_hint_2: {
    id: 'w3_t2_hint_2',
    text: 'Snap UPS Battery Failover and Immutable Cloud Backup into the slots.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 4 - Ticket 4.1: SOAR Login Guard (Obj 4.8 — Milestone 3 Vertical Slice!)
  w4_t1_brief: {
    id: 'w4_t1_brief',
    text: 'Build a SOAR playbook! Stop brute-force waves of 5 or more failed logins, alert the SIEM, and never lock out one-typo staff.',
    highlightTargetId: 'briefing-card',
  },
  w4_t1_pass: {
    id: 'w4_t1_pass',
    text: 'Textbook SOAR automation! Your threshold locked out the brute-force wave, alerted the SIEM, and kept normal staff working.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t1_fail_trigger: {
    id: 'w4_t1_fail_trigger',
    text: 'Oops! Locking accounts on a single typo frustrated Maya from accounting! Use IF Failed Logins >= 5 instead.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t1_fail_lock: {
    id: 'w4_t1_fail_lock',
    text: 'The brute-force bot kept guessing passwords! Snap Lock Account to stop repeated failed logins automatically.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t1_fail_notify: {
    id: 'w4_t1_fail_notify',
    text: 'You blocked the bot, but the SOC team never saw it! Add Send SIEM Alert to log the incident.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t1_hint_1: {
    id: 'w4_t1_hint_1',
    text: 'Hint: Start with an IF trigger for 5 or more failures, then add two THEN responses: Lock and Alert.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t1_hint_2: {
    id: 'w4_t1_hint_2',
    text: 'Snap IF Failed Logins >= 5, then Lock Account, then Send SIEM Alert.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 4 - Ticket 4.2: The Ransomware Triage (Obj 4.6)
  w4_t2_brief: {
    id: 'w4_t2_brief',
    text: 'An infected laptop is spreading ransomware on the network! Contain the host via EDR and capture evidence for forensics.',
    highlightTargetId: 'briefing-card',
  },
  w4_t2_pass: {
    id: 'w4_t2_pass',
    text: 'Calm under pressure! EDR isolation stopped the spread, and forensic capture preserved memory clues for investigation.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t2_fail_spread: {
    id: 'w4_t2_fail_spread',
    text: 'The worm jumped to neighboring desks! Snap EDR Isolate Host to contain the infected machine right away.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t2_fail_evidence: {
    id: 'w4_t2_fail_evidence',
    text: 'We stopped the spread, but lost the attack trail! Add Preserve Forensic Image before wiping anything.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t2_fail_fp: {
    id: 'w4_t2_fail_fp',
    text: 'Pulling the power cord on the whole office wiped volatile memory and halted healthy workers! Isolate only the bad host.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t2_hint_1: {
    id: 'w4_t2_hint_1',
    text: 'Hint: Incident response prioritizes rapid containment of the affected endpoint and preserving digital evidence.',
    highlightTargetId: 'sim-caption-box',
  },
  w4_t2_hint_2: {
    id: 'w4_t2_hint_2',
    text: 'Snap EDR Isolate Host and Preserve Forensic Image into your playbook.',
    highlightTargetId: 'sim-caption-box',
  },

  // World 5 - Ticket 5.1: The Executive Risk Desk (Obj 5.2)
  w5_t1_brief: {
    id: 'w5_t1_brief',
    text: 'Balance risk and budget! Mitigate web flaws with a WAF and transfer catastrophic breach costs using cyber insurance.',
    highlightTargetId: 'briefing-card',
  },
  w5_t1_pass: {
    id: 'w5_t1_pass',
    text: 'Wise governance! You mitigated active web risks with a WAF and transferred rare financial shock via insurance.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t1_fail_mitigate: {
    id: 'w5_t1_fail_mitigate',
    text: 'An unpatched web flaw was exploited! Snap Mitigate: Patch & WAF to lower technical likelihood.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t1_fail_transfer: {
    id: 'w5_t1_fail_transfer',
    text: 'A rare legal claim drained the town reserve! Add Transfer: Cyber Insurance to share catastrophic financial impact.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t1_fail_fp: {
    id: 'w5_t1_fail_fp',
    text: 'Avoiding risk by shutting down the entire store killed all town revenue! Mitigate and transfer smartly instead.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t1_hint_1: {
    id: 'w5_t1_hint_1',
    text: 'Hint: Mitigation reduces technical risk directly; Transfer shifts heavy financial liability to an insurer.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t1_hint_2: {
    id: 'w5_t1_hint_2',
    text: 'Snap Mitigate (Patch & WAF) together with Transfer (Cyber Insurance).',
    highlightTargetId: 'sim-caption-box',
  },

  // World 5 - Ticket 5.2: The Vendor Audit (Obj 5.4)
  w5_t2_brief: {
    id: 'w5_t2_brief',
    text: 'A new cloud contractor wants access to town data. Require an NDA & SLA, and limit access with RBAC.',
    highlightTargetId: 'briefing-card',
  },
  w5_t2_pass: {
    id: 'w5_t2_pass',
    text: 'Audit passed! Signed agreements protect confidentiality and uptime, while RBAC keeps vendor permissions strictly scoped.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t2_fail_contract: {
    id: 'w5_t2_fail_contract',
    text: 'The vendor leaked roadmap notes with no legal penalty! Snap Require NDA & SLA before onboarding partners.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t2_fail_rbac: {
    id: 'w5_t2_fail_rbac',
    text: 'A vendor intern accidentally edited payroll records! Add Enforce RBAC Least Privilege to restrict vendor scope.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t2_fail_fp: {
    id: 'w5_t2_fail_fp',
    text: 'Banning all outside vendors stalled our repair crew! Onboard partners safely using contracts and least privilege.',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t2_hint_1: {
    id: 'w5_t2_hint_1',
    text: 'Hint: Third-party oversight pairs legal agreements (NDA/SLA) with technical least-privilege access (RBAC).',
    highlightTargetId: 'sim-caption-box',
  },
  w5_t2_hint_2: {
    id: 'w5_t2_hint_2',
    text: 'Snap Require NDA & SLA and Enforce RBAC Least Privilege, then test the onboarding flow.',
    highlightTargetId: 'sim-caption-box',
  },
};
