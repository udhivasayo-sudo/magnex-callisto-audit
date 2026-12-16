import { expect } from "chai";
import { describe, it } from "mocha";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

describe("MagnexPresale", function () {
  it("rejects payment tokens with the wrong decimal scale", async function () {
    const [owner, treasury] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [owner.address]);
    const payment = await ethers.deployContract("TestPayment8");
    const start = (await networkHelpers.time.latest()) + 100;
    await expect(ethers.deployContract("MagnexPresale", [
      await payment.getAddress(), await token.getAddress(), treasury.address,
      start, start + 1000, start + 1000, 1n
    ])).to.be.revertedWith("decimals");
  });

  it("requires TGE to equal the presale end", async function () {
    const [owner, treasury] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [owner.address]);
    const payment = await ethers.deployContract("TestPayment");
    const start = (await networkHelpers.time.latest()) + 100;
    const end = start + 1000;
    await expect(ethers.deployContract("MagnexPresale", [
      await payment.getAddress(), await token.getAddress(), treasury.address,
      start, end, end + 1, 1n
    ])).to.be.revertedWith("parameters");
  });

  it("supports 18-decimal payment tokens with equivalent pricing", async function () {
    const [owner, buyer, treasury] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [owner.address]);
    const payment = await ethers.deployContract("TestPayment18");
    const start = (await networkHelpers.time.latest()) + 100;
    const end = start + 1000;
    const tge = end;
    const sale = await ethers.deployContract("MagnexPresale", [
      await payment.getAddress(),
      await token.getAddress(),
      treasury.address,
      start,
      end,
      tge,
      ethers.parseEther("1")
    ]);
    const saleAddress = await sale.getAddress();
    const onePaymentToken = ethers.parseEther("1");
    await sale.connect(treasury).setPaused(false);
    await token.transfer(saleAddress, ethers.parseEther("400000000"));
    await payment.transfer(buyer.address, onePaymentToken);
    await payment.connect(buyer).approve(saleAddress, onePaymentToken);

    expect(await sale.paymentDecimals()).to.equal(18);
    expect(await sale.HARD_CAP()).to.equal(ethers.parseEther("1000000"));
    expect(await sale.PAYMENT_TO_TOKEN_RATE()).to.equal(400n);
    await networkHelpers.time.increaseTo(start);
    await expect(sale.connect(buyer).buy(onePaymentToken))
      .to.emit(sale, "Purchased")
      .withArgs(buyer.address, onePaymentToken, ethers.parseEther("400"));
    expect(await sale.raised()).to.equal(onePaymentToken);
  });

  async function setup(cap) {
    const [owner, buyer, treasury] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [owner.address]);
    const payment = await ethers.deployContract("TestPayment");
    const start = (await networkHelpers.time.latest()) + 100;
    const end = start + 1000;
    const tge = end;
    const sale = await ethers.deployContract("MagnexPresale", [
      await payment.getAddress(), await token.getAddress(), treasury.address, start, end, tge, cap
    ]);
    const address = await sale.getAddress();
    await expect(sale.connect(buyer).setPaused(false)).to.be.revertedWith("treasury");
    expect(await sale.paused()).to.equal(true);
    await sale.connect(treasury).setPaused(false);
    await token.transfer(address, ethers.parseEther("400000000"));
    const buyerFunding = 1_000_000n * 1_000_000n;
    await payment.transfer(buyer.address, buyerFunding);
    await payment.connect(buyer).approve(address, buyerFunding);
    return { buyer, treasury, token, payment, sale, start, end, tge, buyerFunding };
  }

  it("escrows payment and releases vested tokens after success", async function () {
    const { buyer, treasury, token, payment, sale, start, end, tge } = await setup(1000000n);
    await expect(sale.connect(buyer).buy(1000000n)).to.be.revertedWith("sale");
    await expect(sale.finalize()).to.be.revertedWith("finalize");
    await networkHelpers.time.increaseTo(start);
    await sale.connect(buyer).buy(1000000n);
    await expect(sale.connect(treasury).withdraw()).to.be.revertedWith("treasury");
    await networkHelpers.time.increaseTo(end);
    await expect(sale.finalize()).to.emit(sale, "Finalized").withArgs(true, 1000000n);
    await sale.connect(treasury).withdraw();
    expect(await payment.balanceOf(treasury.address)).to.equal(1000000n);
    const claimTx = await sale.connect(buyer).claim();
    const claimReceipt = await claimTx.wait();
    const claimBlock = await ethers.provider.getBlock(claimReceipt.blockNumber);
    const elapsed = BigInt(claimBlock.timestamp) - BigInt(tge);
    const initial = ethers.parseEther("80");
    const linearVested = (ethers.parseEther("320") * elapsed) / (365n * 86400n);
    const expectedAtFirstClaim = initial + linearVested;
    await expect(claimTx).to.emit(sale, "Claimed").withArgs(buyer.address, expectedAtFirstClaim);
    expect(await token.balanceOf(buyer.address)).to.equal(expectedAtFirstClaim);
    await networkHelpers.time.setNextBlockTimestamp(tge + 365 * 86400);
    await sale.connect(buyer).claim();
    expect(await token.balanceOf(buyer.address)).to.equal(ethers.parseEther("400"));
  });

  it("enforces pause, zero amount, and hard-cap boundaries", async function () {
    const { buyer, treasury, sale, start } = await setup(1n);
    await sale.connect(treasury).setPaused(true);
    await networkHelpers.time.increaseTo(start);
    await expect(sale.connect(buyer).buy(1n)).to.be.revertedWith("sale");
    await sale.connect(treasury).setPaused(false);
    await expect(sale.connect(buyer).buy(0n)).to.be.revertedWith("sale");
    const hardCap = 1_000_000n * 1_000_000n;
    await expect(sale.connect(buyer).buy(hardCap + 1n)).to.be.revertedWith("sale");
    await expect(sale.connect(buyer).buy(hardCap)).to.emit(sale, "Purchased")
      .withArgs(buyer.address, hardCap, ethers.parseEther("400000000"));
    expect(await sale.raised()).to.equal(hardCap);
    await expect(sale.connect(buyer).buy(1n)).to.be.revertedWith("sale");
  });

  it("does not accept purchases at the end timestamp", async function () {
    const { buyer, sale, start, end } = await setup(1n);
    await networkHelpers.time.increaseTo(start);
    await networkHelpers.time.increaseTo(end);
    await expect(sale.connect(buyer).buy(1n)).to.be.revertedWith("sale");
  });

  it("refunds a failed sale and prevents double refund", async function () {
    const { buyer, treasury, payment, sale, start, end, buyerFunding } = await setup(2000000n);
    await networkHelpers.time.increaseTo(start);
    await sale.connect(buyer).buy(1000000n);
    await networkHelpers.time.increaseTo(end);
    await expect(sale.finalize()).to.emit(sale, "Finalized").withArgs(false, 1000000n);
    await expect(sale.connect(treasury).withdraw()).to.be.revertedWith("treasury");
    await expect(sale.connect(buyer).refund()).to.emit(sale, "Refunded").withArgs(buyer.address, 1000000n);
    expect(await payment.balanceOf(buyer.address)).to.equal(buyerFunding);
    await expect(sale.connect(buyer).refund()).to.be.revertedWith("empty");
  });

  it("locks successful-sale unsold MGNX for 1827 days, then releases it once to treasury", async function () {
    const { buyer, treasury, token, sale, start, end } = await setup(1000000n);
    await networkHelpers.time.increaseTo(start);
    await sale.connect(buyer).buy(1000000n);
    await networkHelpers.time.increaseTo(end);
    await sale.finalize();

    const sold = ethers.parseEther("400");
    const unsold = ethers.parseEther("400000000") - sold;
    expect(await sale.unsoldTokens()).to.equal(unsold);
    const finalizedAt = BigInt((await ethers.provider.getBlock("latest")).timestamp);
    const unlockAt = await sale.unsoldUnlockAt();
    expect(unlockAt).to.equal(finalizedAt + await sale.UNSOLD_LOCK_DURATION());
    await expect(sale.connect(buyer).releaseUnsoldTokens()).to.be.revertedWith("locked");

    await networkHelpers.time.increaseTo(unlockAt);
    await expect(sale.connect(buyer).releaseUnsoldTokens())
      .to.emit(sale, "UnsoldTokensReleased").withArgs(treasury.address, unsold);
    expect(await token.balanceOf(treasury.address)).to.equal(unsold);
    await expect(sale.connect(buyer).releaseUnsoldTokens()).to.be.revertedWith("locked");
  });

  it("locks the full allocation after a failed sale while refunds remain available", async function () {
    const { buyer, treasury, token, payment, sale, start, end, buyerFunding } = await setup(2000000n);
    await networkHelpers.time.increaseTo(start);
    await sale.connect(buyer).buy(1000000n);
    await networkHelpers.time.increaseTo(end);
    await sale.finalize();

    const allocation = ethers.parseEther("400000000");
    expect(await sale.unsoldTokens()).to.equal(allocation);
    const unlockAt = await sale.unsoldUnlockAt();
    await expect(sale.connect(buyer).releaseUnsoldTokens()).to.be.revertedWith("locked");
    await expect(sale.connect(buyer).refund()).to.emit(sale, "Refunded").withArgs(buyer.address, 1000000n);
    expect(await payment.balanceOf(buyer.address)).to.equal(buyerFunding);

    await networkHelpers.time.increaseTo(unlockAt);
    await sale.connect(buyer).releaseUnsoldTokens();
    expect(await token.balanceOf(treasury.address)).to.equal(allocation);
  });
});