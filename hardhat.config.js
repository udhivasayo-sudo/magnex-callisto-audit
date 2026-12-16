import { configVariable, defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthers from "@nomicfoundation/hardhat-toolbox-mocha-ethers";

export default defineConfig({
  plugins: [hardhatToolboxMochaEthers],
  solidity: "0.8.24",
  paths: {
    sources: "./contracts",
    tests: { mocha: "./test" }
  },
  networks: {
    bnbTestnet: {
      type: "http",
      chainType: "generic",
      chainId: 97,
      url: configVariable("BNB_TESTNET_RPC_URL"),
      accounts: [configVariable("BNB_TESTNET_PRIVATE_KEY")]
    },
    bnbMainnet: {
      type: "http",
      chainType: "generic",
      chainId: 56,
      url: configVariable("BNB_MAINNET_RPC_URL"),
      accounts: [configVariable("BNB_MAINNET_PRIVATE_KEY")]
    }
  }
});
