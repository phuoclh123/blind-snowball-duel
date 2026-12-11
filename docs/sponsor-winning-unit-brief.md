# Sponsor / winning-unit brief — Zama Season 5 Confidential Gaming

Clean-room note: the cloned official template was quarantined unused on Le's
instruction (2026-12-11). This project was scaffolded manually from official
Zama documentation and pinned npm registry packages only.

## Sponsor taste (OFFICIAL + ANALYSIS)
- OFFICIAL: "Games That Couldn't Exist Before" — hidden state / verifiable
  fairness must be the core mechanic; "FHE working is the entry ticket, not
  the goal: we are looking for games that are fun."
- OFFICIAL criteria: gameplay & UX, confidentiality design ("would the game
  break if the state were public?"), fairness, end-to-end Sepolia
  functionality, 3-minute real-person demo quality, code quality/tests/docs.
- OFFICIAL Season 4 lesson: complete usable products beat proofs of concept;
  winning design removes structural information leaks, not just encrypts data.
- ANALYSIS: familiar game understood in 10 seconds + one confidentiality
  twist impossible on a public chain + production completeness.

## Winning-unit gate (6 lines)
1. Judge rewards: fun game, confidentiality as core mechanic, verifiable
   fairness, complete Sepolia round, convincing real-person video, clean code.
2. Winning unit: a complete simultaneous mind-game match where every move is
   secret until adjudication and only hit/graze/miss is revealed.
3. Top/median: median = secret-number/Battleship/mystery-box that runs but is
   thin; top benchmark seen = fog-of-war strategy with AI, private stakes,
   verified contracts, tests, live demo.
4. Tie-break: none published; max 3 winners, allocation adjustable by quality.
5. Submission: one final submission assumed; contract+frontend on Sepolia,
   public demo, docs, real-person 3-min video, X thread/article, before
   14/12/2026 23:59 AOE (= 18:59 15/12 Vietnam). Form fields/KYC/country/
   payout timing not publicly verified yet.
6. EV: 1 track / 3 prizes, dense field since 09/11 — only worth it near the
   top benchmark on fun + confidentiality depth + completeness; kill gate
   evening 12/12 if no real encrypted Sepolia round.

## Build implications
1. Fairness = simultaneity: both sides lock encrypted moves before reveal;
   rival lanes are encrypted randomness generated onchain in the same tx —
   no house server knows them.
2. AI mode must not break the thesis: no plaintext AI moves anywhere.
3. No stuck matches: anyone can finalize with the KMS proof; rematch 1-click;
   solo vs AI so judges finish a match in minutes.
4. Leak-removal design: lanes are never revealed, even after the match; only
   the packed outcome code becomes public. README leads with
   encrypted/public/why-it-breaks-if-public table.
5. Video shows a full first-to-5 match; opening line: "On a public chain
   you'd see my dodge before throwing."
