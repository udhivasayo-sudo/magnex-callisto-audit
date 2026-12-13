import { network } from "hardhat";

async function main() {
  const connection = await network.create();
  const chain = await connection.ethers.provider.getNetwork();
  if (chain.chainId !== 97n) throw new Error("BNB testnet only");

  const address = process.env.TEST_PRESALE_ADDRESS;
  if (typeof address !== "string" || !connection.ethers.isAddress(address) || address === connection.ethers.ZeroAddress) {
    throw new Error("Set TEST_PRESALE_ADDRESS to the deployed testnet presale contract");
  }

  const [signer] = await connection.ethers.getSigners();
  const sale = await connection.ethers.getContractAt("MagnexPresale", address, signer);
  const treasury = await sale.treasury();
  if (signer.address.toLowerCase() !== treasury.toLowerCase()) {
    throw new Error("Configured signer must match the presale treasury");
  }
  if (await sale.finalized()) throw new Error("Sale is already finalized");

  const tokenAddress = await sale.token();
  const token = await connection.ethers.getContractAt("MagnexToken", tokenAddress);
  const funding = await token.balanceOf(address);
  const allocation = await sale.ALLOCATION();
  if (funding < allocation) throw new Error("Presale allocation is not fully funded");

  const now = BigInt((await connection.ethers.provider.getBlock("latest")).timestamp);
  const end = await sale.end();
  if (now >= end) throw new Error("Sale window has ended");

  if (await sale.paused()) {
    const tx = await sale.setPaused(false);
    await tx.wait();
  }
  if (await sale.paused()) throw new Error("Presale remains paused");

  console.log(JSON.stringify({
    chainId: Number(chain.chainId),
    presale: address,
    treasury,
    token: tokenAddress,
    fundedTokens: funding.toString(),
    allocation: allocation.toString(),
    start: Number(await sale.start()),
    end: Number(end),
    paused: false
  }, null, 2));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});