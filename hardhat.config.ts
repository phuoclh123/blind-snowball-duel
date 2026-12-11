import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";
import "@fhevm/hardhat-plugin";
import { HardhatUserConfig } from "hardhat/config";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

// Sepolia test wallet lives OUTSIDE the repo (chmod 600), never committed.
function sepoliaAccounts(): string[] {
  if (process.env.SEPOLIA_PRIVATE_KEY) return [process.env.SEPOLIA_PRIVATE_KEY];
  const walletFile = path.join(os.homedir(), ".zama-season5", "sepolia-wallet.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(walletFile, "utf8"));
    if (typeof parsed.privateKey === "string") return [parsed.privateKey];
  } catch {
    /* no wallet yet: read-only network access still works */
  }
  return [];
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: "cancun",
    },
  },
  networks: {
    hardhat: {},
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
      chainId: 11155111,
      accounts: sepoliaAccounts(),
    },
  },
  mocha: { timeout: 180000 },
};

export default config;
