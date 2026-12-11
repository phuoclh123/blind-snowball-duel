import { ethers, network } from "hardhat";
import * as fs from "fs";
import * as path from "path";
// Node entry of the pinned relayer SDK generation (matches contract/plugin).
// eslint-disable-next-line @typescript-eslint/no-var-requires
const relayer = require("@zama-fhe/relayer-sdk/node");

/**
 * Plays ONE full encrypted round on Sepolia with the agent test wallet:
 * startMatch -> client-side FHE encryption -> playRound ->
 * relayer publicDecrypt (outcome only) -> finalizeRound (KMS proof check).
 * Prints every tx hash as gate evidence. Testnet only.
 */
async function main() {
  if (network.name !== "sepolia") throw new Error("Run with --network sepolia");
  const deployment = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "deployments", "sepolia.json"), "utf8"),
  );
  const address: string = deployment.address;
  const [player] = await ethers.getSigners();
  if (!player) throw new Error("No Sepolia signer configured");
  console.log(`Player (test wallet): ${player.address}`);
  console.log(`Contract: ${address}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(player.address))} ETH`);

  const duel = await ethers.getContractAt("BlindSnowballDuel", address, player);

  let state = await duel.getMatch(player.address);
  console.log(`State before: phase=${state.phase} round=${state.round} score=${state.playerScore}-${state.aiScore}`);
  if (Number(state.phase) !== 1) {
    const startTx = await duel.startMatch();
    await startTx.wait();
    console.log(`startMatch tx: ${startTx.hash}`);
  }

  const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";
  const instance = await relayer.createInstance({ ...relayer.SepoliaConfig, network: rpcUrl });

  const dodge = 1;
  const throwLane = 2;
  const input = instance.createEncryptedInput(address, player.address);
  input.add8(dodge);
  input.add8(throwLane);
  const enc = await input.encrypt();
  console.log("Client-side FHE encryption done (dodge+throw lanes encrypted).");

  const playTx = await duel.playRound(enc.handles[0], enc.handles[1], enc.inputProof);
  const receipt = await playTx.wait();
  console.log(`playRound tx: ${playTx.hash} (block ${receipt?.blockNumber}, gasUsed ${receipt?.gasUsed})`);

  const handle = await duel.pendingOutcomeHandle(player.address);
  console.log(`Pending outcome handle: ${handle}`);

  const result = await instance.publicDecrypt([handle]);
  const packed = Number(Object.values(result.clearValues)[0]);
  console.log(`publicDecrypt packed outcome: ${packed} (playerCode=${Math.floor(packed / 3)}, aiCode=${packed % 3})`);

  const finTx = await duel.finalizeRound(result.abiEncodedClearValues, result.decryptionProof);
  const finReceipt = await finTx.wait();
  console.log(`finalizeRound tx: ${finTx.hash} (block ${finReceipt?.blockNumber}, gasUsed ${finReceipt?.gasUsed})`);

  state = await duel.getMatch(player.address);
  console.log(
    `State after: phase=${state.phase} round=${state.round} score=${state.playerScore}-${state.aiScore} playerWon=${state.playerWon}`,
  );
  console.log(`Balance after: ${ethers.formatEther(await ethers.provider.getBalance(player.address))} ETH`);

  const evidence = {
    contract: address,
    player: player.address,
    startTx: null as string | null,
    playRoundTx: playTx.hash,
    finalizeRoundTx: finTx.hash,
    packedOutcome: packed,
    round: Number(state.round),
    playerScore: Number(state.playerScore),
    aiScore: Number(state.aiScore),
    network: "sepolia",
    chainId: 11155111,
    playedAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(__dirname, "..", "deployments", "sepolia-round-evidence.json"),
    JSON.stringify(evidence, null, 2),
  );
  console.log("Evidence written to deployments/sepolia-round-evidence.json");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
