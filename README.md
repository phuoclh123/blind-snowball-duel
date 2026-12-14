# ❄️ Blind Snowball Duel

**A simultaneous secret-move duel that could not exist on a public blockchain.**
Built for the Zama Developer Program — Mainnet Season 5: Confidential Gaming.

▶️ **Play the demo:** https://phuoclh123.github.io/blind-snowball-duel/
(Practice mode is instant; Sepolia mode is real FHE with your own wallet.)

> **Author / submission identity:** Le Phuoc (GitHub `phuoclh123`; also
> `lehuuphuoc86` on other platforms — same person).

> **Disclaimer:** This project is not audited, endorsed or operated by Zama. Use at your own risk.

On a transparent chain, your rival sees your dodge before throwing, so a
simultaneous mind game collapses into a first-mover exploit. Blind Snowball
Duel locks both sides' moves under Zama FHE: each round you secretly choose a
lane to stand in and a lane to throw at (4 lanes), the rival's lanes are
generated as **encrypted randomness inside the same transaction**, and the
contract adjudicates entirely on encrypted data. Only the packed outcome —
miss / graze / hit per side — is made publicly decryptable. **Lanes are never
revealed, even after the match.** First to 5 points (hit = 2, graze = 1).

## What stays encrypted / what is public

| Data | Visibility | Why |
|---|---|---|
| Your dodge lane, your throw lane | 🔒 FHE-encrypted in your browser | If public, the rival dodges every throw |
| Rival dodge / throw lanes | 🔒 Encrypted randomness onchain (`FHE.randEuint8`) | No house server knows them; fairness is verifiable |
| Round outcome code (0–8) | 🌐 Public, KMS-signed | The only reveal; verified onchain with `FHE.checkSignatures` |
| Scores, round, winner | 🌐 Public | Derived solely from revealed outcomes |

Design decision (leak removal): there is no "reveal your move" step at all.
Most hidden-move games eventually publish the secret for audit; here the
outcome proof replaces disclosure, so position history can never be mined.

## Fairness / trust model

- **Simultaneity:** your encrypted move and the rival's encrypted-random move
  are created in one transaction; neither side can react to the other.
- **No house knowledge:** rival lanes are `FHE.randEuint8(4)` ciphertexts.
  The operator cannot know or bias them beyond the protocol's randomness.
- **Unforgeable outcomes:** `finalizeRound` verifies KMS signatures over the
  exact pending handle before touching scores; forged proofs revert (tested).
- **No hostage matches:** anyone holding the valid decryption proof can
  finalize; restarting a match is one click.
- Limits: this is a testnet game with no stakes. Outcome codes leak the
  *result category* each round (by design — that is the game), which gives
  partial information over many rounds, exactly like hit/miss in Battleship.

## How a round works

1. `startMatch()` — resets your match state.
2. Frontend encrypts `(dodgeLane, throwLane)` with the Zama relayer SDK,
   bound to your address + this contract, and calls `playRound(...)`.
3. Contract folds lanes modulo 4 on encrypted data (malformed clients cannot
   stall the match), draws rival lanes via encrypted randomness, computes
   hit/graze/miss for both sides with `FHE.eq`/`FHE.select`, packs the result
   into one `euint8`, and marks only that handle publicly decryptable.
4. Frontend requests KMS public decryption of the outcome handle and calls
   `finalizeRound(cleartexts, proof)`; the contract verifies signatures,
   updates scores, and declares a winner at 5+ points with a lead.

## Run it

```bash
npm install --ignore-scripts   # pinned versions, no lifecycle scripts
npm run compile
npm test                       # FHEVM mock: full encrypted match, forged-proof rejection
```

Deploy to Sepolia (test wallet key stays outside the repo):

```bash
npm run deploy:sepolia
```

Frontend is a single static file: `frontend/index.html` (Practice simulation +
real Sepolia mode via MetaMask), preconfigured with the deployed contract
address below. The arena is fully animated with the team's real Snowball
Smash character sprites (10 selectable fighters; Snowman by default vs the
Penguin rival in FHE fog) on the Snowball Smash Christmas-village backdrop:
idle bobbing, lane hops, aim arc, wind-up throws, two snowballs
flying simultaneously with shadows and snow trails, hit/graze/miss impacts,
dizzy stars, and a winner celebration — while the rival stays inside FHE fog
so no secret lane is ever depicted. `prefers-reduced-motion` is respected. Replay one full encrypted round from the CLI with
`npm run play:sepolia-round` (test wallet key outside the repo).

## Stack (pinned, clean-room)

Scaffolded manually from official Zama documentation and npm registry
packages — no template clone was used. `@fhevm/solidity 0.11.1`,
`@fhevm/hardhat-plugin 0.4.2`, `@zama-fhe/relayer-sdk 0.4.1`,
Hardhat 2.28.6, ethers 6.16.0, Solidity 0.8.27.

## Deployment (Sepolia, verified live 12/12/2026)

- **Contract:** [`0x0A92f12538aA4Cf6765C3aEF9E4Fed31d3932eA9`](https://sepolia.etherscan.io/address/0x0A92f12538aA4Cf6765C3aEF9E4Fed31d3932eA9)
- **Deploy tx:** [`0xb30ff437…4b95f`](https://sepolia.etherscan.io/tx/0xb30ff437d33507ae5dadc0dba638f5093176d41c2904dfc75eb39dc09284b95f)
- **One full encrypted round, end to end on Sepolia** (agent test wallet
  `0x270adb2DfB5d47798F31d363Fb5624d1b85253bf`):
  - `startMatch`: [`0xc765d74d…6e49`](https://sepolia.etherscan.io/tx/0xc765d74dc7942ed32675624a4262ee7dad4296c4187acabea180340b0f3c6e49)
  - `playRound` (client-side FHE encryption, encrypted-random rival lanes):
    [`0x904292f8…2861`](https://sepolia.etherscan.io/tx/0x904292f89c833ec34a649eb932856f9ecd5489448e652b2428a74a5e9dd22861) (block 12316936)
  - KMS `publicDecrypt` of the outcome handle only → packed outcome `1`
    (player miss, rival graze)
  - `finalizeRound` (KMS signatures verified onchain):
    [`0x28f56d3d…f143`](https://sepolia.etherscan.io/tx/0x28f56d3d0f1819f883754976e294d5f4c535202b760866449b873b120ed9f143) (block 12316937)
  - State after: round 1, score 0–1. Machine-readable evidence:
    `deployments/sepolia.json`, `deployments/sepolia-round-evidence.json`.
- **Source verification:** ✅ verified on
  [Sourcify](https://repo.sourcify.dev/11155111/0x0A92f12538aA4Cf6765C3aEF9E4Fed31d3932eA9)
  (runtime bytecode match, 11/12/2026). Etherscan source tab may lag —
  Sourcify's automatic Etherscan submission hit Etherscan's daily limit;
  manual fallback: Etherscan Sepolia → contract → Verify & Publish →
  Solidity 0.8.27, optimizer 200 runs, EVM cancun, standard-JSON input from
  `artifacts/build-info/` after `npm run compile`.

## Art direction / asset note

The arena visuals are the actual art of **Snowball Smash**, the team's own
Verse8 Christmas game jam project, reused with the project owner's direction:
the 10 transparent fighter sprites and the Christmas-village lobby backdrop
(cottages with lit windows, snow-covered pines with string lights and gifts,
big snowflakes) were extracted from the team's Snowball Smash v1.2 playtest
build; the backdrop was cleaned of its lobby UI/characters by inpainting, and
all assets are embedded as optimized WebP data URIs in the single-file
frontend (~169 KB of art). No MapleStory / Nine Chronicles IP is used.
