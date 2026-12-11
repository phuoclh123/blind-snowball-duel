import { ethers, network } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer account configured for this network");
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Network: ${network.name}`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance: ${ethers.formatEther(balance)} ETH`);
  if (balance === 0n) throw new Error("Deployer has 0 ETH — fund via faucet first");

  const factory = await ethers.getContractFactory("BlindSnowballDuel");
  const duel = await factory.deploy();
  const tx = duel.deploymentTransaction();
  await duel.waitForDeployment();
  const address = await duel.getAddress();
  console.log(`BlindSnowballDuel deployed: ${address}`);
  console.log(`Deploy tx: ${tx?.hash}`);

  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, `${network.name}.json`),
    JSON.stringify(
      { contract: "BlindSnowballDuel", address, deployTx: tx?.hash, deployer: deployer.address, network: network.name, chainId: Number((await ethers.provider.getNetwork()).chainId) },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
