import { network } from "hardhat";

const ALLOCATION = 400_000_000n * 10n ** 18n;
const DEFAULT_SOFT_CAP = 500_000n * 10n ** 18n;
const DEFAULT_START_DELAY = 60n * 60n;
const DEFAULT_SALE_DURATION = 90n * 24n * 60n * 60n;
// Owner-approved BNB-Peg BSC-USD (USDT), 18 decimals.
const APPROVED_PAYMENT_TOKEN = "0x55d398326f99059fF775485246999027B3197955";
// Treasury address explicitly provided by the owner. It is immutable in both contracts.
const APPROVED_TREASURY = "0x571c6ae2fd8852775e7e26826c8829746b7561a2";
const DEPLOY_CONFIRMATION = "DEPLOY_MAGNEX_PRESALE_ON_BNB_MAINNET";

function required(name) {
  const value = process.env[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(\`Missing required environment value: \${name}\`);
  }
  return value;
}

function timestamp(name) {
  const value = required(name);
  if (!/^[0-9]+$/.test(value)) {
    throw new Error(\`\${name} must be a Unix timestamp in seconds\`);
  }
  return BigInt(value);
}

async function verifySafeTreasury(ethers, treasury) {
  const code = await ethers.provider.getCode(treasury);
  if (code === "0x") {
    throw new Error("Selected treasury has no deployed contract code; refusing to deploy without an on-chain multisig");
  }

  const safe = new ethers.Contract(
    treasury,
    [
      "function getThreshold() view returns (uint256)",
      "function getOwners() view returns (address[])"
    ],
    ethers.provider
  );

  let threshold;
  let owners;
  try {
    [threshold, owners] = await Promise.all([safe.getThreshold(), safe.getOwners()]);
  } catch {
    throw new Error("Selected treasury does not expose the expected Safe multisig methods; deployment refused");
  }
  if (threshold < 2n || owners.length < 2 || threshold > BigInt(owners.length)) {
    throw new Error("Selected treasury must be a Safe multisig with at least two owners and a threshold of at least two");
  }
}

async function main() {
  if (process.env.CONFIRM_MAGNEX_MAINNET_DEPLOY !== DEPLOY_CONFIRMATION) {
    throw new Error(\`Set CONFIRM_MAGNEX_MAINNET_DEPLOY=\${DEPLOY_CONFIRMATION} to authorize this deployment command\`);
  }

  const connection = await network.create();
  const { ethers } = connection;
  const chain = await ethers.provider.getNetwork();
  if (chain.chainId !== 56n) throw new Error("BNB mainnet only (chain ID 56)");

  const treasury = ethers.getAddress(APPROVED_TREASURY);
  await verifySafeTreasury(ethers, treasury);

  const paymentAddress = ethers.getAddress(APPROVED_PAYMENT_TOKEN);
  const paymentCode = await ethers.provider.getCode(paymentAddress);
  if (paymentCode === "0x") throw new Error("Approved BNB payment token has no contract code");

  const payment = new ethers.Contract(
    paymentAddress,
    ["function decimals() view returns (uint8)"],
    ethers.provider
  );
  const paymentDecimals = Number(await payment.decimals());
  if (paymentDecimals !== 18) {
    throw new Error("Approved BNB-Peg BSC-USD contract must report 18 decimals");
  }
  const hardCap = 1_000_000n * 10n ** BigInt(paymentDecimals);
  const latest = await ethers.provider.getBlock("latest");
  if (latest === null) throw new Error("Cannot read latest BNB block");

  const start = process.env.MAINNET_SALE_START
    ? timestamp("MAINNET_SALE_START")
    : BigInt(latest.timestamp) + DEFAULT_START_DELAY;
  const end = process.env.MAINNET_SALE_END
    ? timestamp("MAINNET_SALE_END")
    : start + DEFAULT_SALE_DURATION;
  const tge = process.env.MAINNET_TGE
    ? timestamp("MAINNET_TGE")
    : end;
  const softCap = process.env.MAINNET_SOFT_CAP
    ? BigInt(process.env.MAINNET_SOFT_CAP)
    : DEFAULT_SOFT_CAP;

  if (start <= BigInt(latest.timestamp) || end <= start || tge < end) {
    throw new Error("Sale timestamps must be future start < end <= TGE");
  }
  if (softCap <= 0n || softCap > hardCap) {
    throw new Error("MAINNET_SOFT_CAP must be positive and no greater than the hard cap, in payment-token base units");
  }

  const [deployer] = await ethers.getSigners();
  const token = await ethers.deployContract("MagnexToken", [treasury]);
  await token.waitForDeployment();

  const sale = await ethers.deployContract("MagnexPresale", [
    paymentAddress,
    await token.getAddress(),
    treasury,
    start,
    end,
    tge,
    softCap
  ]);
  await sale.waitForDeployment();

  if (!(await sale.paused())) throw new Error("Presale deployment did not remain paused");
  if ((await token.treasury()).toLowerCase() !== treasury.toLowerCase()) {
    throw new Error("Token treasury verification failed");
  }

  console.log(JSON.stringify({
    chainId: Number(chain.chainId),
    deployer: deployer.address,
    treasury,
    paymentToken: paymentAddress,
    paymentDecimals,
    token: await token.getAddress(),
    presale: await sale.getAddress(),
    start: start.toString(),
    end: end.toString(),
    tge: tge.toString(),
    softCap: softCap.toString(),
    hardCap: hardCap.toString(),
    paused: await sale.paused(),
    nextRequiredAction: {
      from: treasury,
      to: await sale.getAddress(),
      method: "transfer",
      token: await token.getAddress(),
      amount: ALLOCATION.toString(),
      note: "Treasury must fund the full presale allocation before any treasury-authorized unpause."
    }
  }, null, 2));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
