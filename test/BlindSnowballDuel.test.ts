import { expect } from "chai";
import { ethers, fhevm } from "hardhat";

describe("BlindSnowballDuel (FHEVM mock)", function () {
  before(function () {
    if (!fhevm.isMock) this.skip();
  });

  async function deploy() {
    const [player, stranger] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("BlindSnowballDuel");
    const duel = await factory.deploy();
    await duel.waitForDeployment();
    return { duel, player, stranger, address: await duel.getAddress() };
  }

  async function playOneRound(duel: any, address: string, player: any, dodge: number, throwLane: number) {
    const input = fhevm.createEncryptedInput(address, player.address);
    input.add8(dodge);
    input.add8(throwLane);
    const enc = await input.encrypt();
    const tx = await duel.connect(player).playRound(enc.handles[0], enc.handles[1], enc.inputProof);
    await tx.wait();
    const handle = await duel.pendingOutcomeHandle(player.address);
    const result = await fhevm.publicDecrypt([handle]);
    const fin = await duel
      .connect(player)
      .finalizeRound(result.abiEncodedClearValues, result.decryptionProof);
    await fin.wait();
    return result;
  }

  it("plays a full encrypted round and reveals only the packed outcome", async function () {
    const { duel, player, address } = await deploy();
    await (await duel.connect(player).startMatch()).wait();

    const result = await playOneRound(duel, address, player, 1, 2);
    const packed = Number(Object.values(result.clearValues)[0]);
    expect(packed).to.be.within(0, 8);

    const state = await duel.getMatch(player.address);
    expect(Number(state.round)).to.equal(1);
    expect(Number(state.playerScore)).to.equal(Math.floor(packed / 3));
    expect(Number(state.aiScore)).to.equal(packed % 3);
  });

  it("rejects moves before start and double-finalize", async function () {
    const { duel, player, address } = await deploy();
    const input = fhevm.createEncryptedInput(address, player.address);
    input.add8(0);
    input.add8(0);
    const enc = await input.encrypt();
    await expect(
      duel.connect(player).playRound(enc.handles[0], enc.handles[1], enc.inputProof),
    ).to.be.revertedWithCustomError(duel, "MatchNotAwaitingMove");

    await (await duel.connect(player).startMatch()).wait();
    await playOneRound(duel, address, player, 0, 3);
    await expect(duel.connect(player).finalizeRound("0x", "0x")).to.be.revertedWithCustomError(
      duel,
      "MatchNotAwaitingReveal",
    );
  });

  it("rejects a forged decryption proof", async function () {
    const { duel, player, address } = await deploy();
    await (await duel.connect(player).startMatch()).wait();
    const input = fhevm.createEncryptedInput(address, player.address);
    input.add8(2);
    input.add8(2);
    const enc = await input.encrypt();
    await (await duel.connect(player).playRound(enc.handles[0], enc.handles[1], enc.inputProof)).wait();
    const forgedClear = ethers.AbiCoder.defaultAbiCoder().encode(["uint8"], [8]);
    await expect(duel.connect(player).finalizeRound(forgedClear, "0x1234")).to.be.reverted;
  });

  it("completes a whole match to a winner", async function () {
    const { duel, player, address } = await deploy();
    await (await duel.connect(player).startMatch()).wait();
    for (let i = 0; i < 40; i++) {
      const state = await duel.getMatch(player.address);
      if (Number(state.phase) === 3) break; // Finished
      await playOneRound(duel, address, player, i % 4, (i * 7) % 4);
    }
    const final = await duel.getMatch(player.address);
    expect(Number(final.phase)).to.equal(3);
    expect(Math.max(Number(final.playerScore), Number(final.aiScore))).to.be.at.least(5);
    expect(final.playerWon).to.equal(Number(final.playerScore) > Number(final.aiScore));
  });

  it("keeps matches independent per player", async function () {
    const { duel, player, stranger, address } = await deploy();
    await (await duel.connect(player).startMatch()).wait();
    await playOneRound(duel, address, player, 1, 1);
    const other = await duel.getMatch(stranger.address);
    expect(Number(other.round)).to.equal(0);
    expect(Number(other.phase)).to.equal(0); // Idle
  });
});
