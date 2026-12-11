# Submission package — DRAFTS (nothing posted/submitted yet)

## X thread draft (English)
1. ❄️ Blind Snowball Duel — a game that couldn't exist on a public chain.
   On a transparent blockchain your rival sees your dodge before throwing.
   With @zama FHE, both sides lock secret moves and only hit/graze/miss is revealed. 🧵
2. Each round: secretly pick a lane to stand in + a lane to throw at.
   Your lanes are encrypted in your browser. The rival's lanes are encrypted
   randomness generated onchain in the same transaction — no house server knows them.
3. The contract adjudicates on encrypted data (FHE.eq / FHE.select) and marks
   ONLY the packed outcome publicly decryptable. KMS signatures are verified
   onchain before scores move. Lanes are never revealed — even after the match.
4. First to 5 points (hit=2, graze=1). Play it on Sepolia: https://phuoclh123.github.io/blind-snowball-duel/
   Contract: https://sepolia.etherscan.io/address/0x0A92f12538aA4Cf6765C3aEF9E4Fed31d3932eA9 · Code + tests: https://github.com/phuoclh123/blind-snowball-duel
   Built for #ZamaDeveloperProgram Season 5 — Confidential Gaming.

## Video pitch script (3:00) — Le records real face/voice, Vietnamese + EN subtitles
- 0:00–0:15 (face on camera) VI: "Chào mọi người, mình là Lê. Đây là Blind Snowball Duel — trò đấu cầu tuyết mà trên blockchain công khai thì không thể tồn tại."
  EN sub: "Hi, I'm Le. This is Blind Snowball Duel — a game that couldn't exist on a public chain."
- 0:15–0:35 (screen: game) VI: "Trên chain minh bạch, đối thủ nhìn thấy ô mình né trước khi ném. Ở đây, cả hai bên khóa nước đi bí mật bằng mã hóa FHE của Zama."
  EN: "On a transparent chain your rival sees your dodge before throwing. Here both sides lock secret moves with Zama FHE."
- 0:35–1:50 (play 2–3 rounds, speed up waits, say so) VI: "Mình chọn ô đứng và ô ném. Lựa chọn được mã hóa ngay trong trình duyệt. Nước đi của đối thủ là số ngẫu nhiên mã hóa sinh ngay trong giao dịch — không máy chủ nào biết. Contract phân xử trên dữ liệu mã hóa, chỉ công bố trúng, sượt hay hụt."
  EN: "I pick where to stand and where to throw. My lanes are encrypted in-browser. The rival's lanes are encrypted randomness generated inside the transaction — no server knows them. The contract adjudicates on encrypted data and reveals only hit, graze, or miss."
- 1:50–2:25 (Etherscan + code) VI: "Đây là contract trên Sepolia và giao dịch vòng đấu thật. Kết quả được KMS ký và contract kiểm chứng chữ ký trước khi cộng điểm. Vị trí của hai bên không bao giờ bị lộ, kể cả sau trận."
  EN: "Here is the Sepolia contract and a real round transaction. The outcome is KMS-signed and verified onchain before scores move. Lanes are never revealed, even after the match."
- 2:25–3:00 (face or game win screen) VI: "Blind Snowball Duel cho thấy FHE mở ra cả một thể loại game đấu trí đồng thời trên chain. Mời mọi người chơi thử ở link bên dưới. Cảm ơn Zama!"
  EN: "Blind Snowball Duel shows FHE unlocking simultaneous mind games onchain. Try the demo below. Thanks, Zama!"

## Submission checklist
- [x] Contract deployed on Sepolia; address/tx in README (Etherscan source verification pending — manual steps in README)
- Contract: 0x0A92f12538aA4Cf6765C3aEF9E4Fed31d3932eA9 · deploy tx 0xb30ff437d33507ae5dadc0dba638f5093176d41c2904dfc75eb39dc09284b95f
- [x] One full encrypted round on Sepolia evidenced: startMatch 0xc765d74dc7942ed32675624a4262ee7dad4296c4187acabea180340b0f3c6e49 · playRound 0x904292f89c833ec34a649eb932856f9ecd5489448e652b2428a74a5e9dd22861 · finalizeRound 0x28f56d3d0f1819f883754976e294d5f4c535202b760866449b873b120ed9f143 (packed outcome 1, score 0–1)
- [x] Public demo URL: https://phuoclh123.github.io/blind-snowball-duel/ (GitHub Pages, contract address configured, animated arena QA headless desktop+mobile: select/mid-flight/HIT/winner/rematch/no-wallet Sepolia, mobile 390px no overflow)
- [x] Public repo https://github.com/phuoclh123/blind-snowball-duel, README with identity block + deployment evidence, mock tests 5/5 passing
- [ ] X thread posted by Le (draft above; tag/hashtag per form guidance)
- [ ] 3-min real-person video recorded by Le, EN subtitles burned in, uploaded
- [ ] Form fields checked at submission time (repo/demo/video/X/wallet)
- [ ] KYC / country eligibility / payout timing: NOT publicly stated as of
      11/12/2026 — confirm in form or via developer@zama.org before submitting
- [ ] Submit by internal deadline 12:00 15/12/2026 VN (official 18:59 15/12 VN)
