import { network } from "hardhat";

const HARD_CAP = 1_000_000n * 10n ** 6n;
const ALLOCATION = 400_000_000n * 10n ** 18n;
const DEPLOY_CONFIRMATION = "DEPLOY_MAGNEX_PRESALE_ON_BNB_MAINNET";

function required(name) {
  const value = process.env[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Missing required environment value: ${name}`);
  }
  return value;
}

function address(ethers, name) {
  const value = required(name);
  if (!ethers.isAddress(value) || value === ethers.ZeroAddress) {
    throw new Error(`${name} must be a valid nonzero EVM address`);
  }
  return ethers.getAddress(value);
}

function timestamp(name) {
  const value = required(name);
  if (!/^[0-9]+$/.test(value)) {
    throw new Error(`${name} must be a Unix timestamp in seconds`);
  }
  return BigInt(value);
}

async function main() {
  if (process.env.CONFIRM_MAGNEX_MAINNET_DEPLOY !== DEPLOY_CONFIRMATION) {
    throw new Error(`Set CONFIRM_MAGNEX_MAINNET_DEPLOY=${DEPLOY_CONFIRMATION} to authorize this deployment command`);
  }

  const connection = await network.create();
  const { ethers } = connection;
  const chain = await ethers.provider.getNetwork();
  if (chain.chainId !== 56n) throw new Error("BNB mainnet only (chain ID 56)");

  const treasury = address(ethers, "MAINNET_TREASURY");
  const paymentAddress = address(ethers, "MAINNET_PAYMENT_TOKEN");
  const paymentCode = await ethers.provider.getCode(paymentAddress);
  if (paymentCode === "0x") throw new Error("MAINNET_PAYMENT_TOKEN has no contract code");

  const payment = new ethers.Contract(
    paymentAddress,
    ["function decimals() view returns (uint8)"],
    ethers.provider
  );
  const paymentDecimals = Number(await payment.decimals());
  if (paymentDecimals !== 6 && paymentDecimals !== 18) {
    throw new Error("Payment token must use 6 or 18 decimals");
  }
  const hardCap = 1_000_000n * 10n ** BigInt(paymentDecimals);

  const start = timestamp("MAINNET_SALE_START");
  const end = timestamp("MAINNET_SALE_END");
  const tge = timestamp("MAINNET_TGE");
  const softCap = BigInt(required("MAINNET_SOFT_CAP"));
  const latest = await ethers.provider.getBlock("latest");
  if (latest === null || start <= BigInt(latest.timestamp) || end <= start || tge < end) {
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