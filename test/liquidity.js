import { expect } from "chai";
import { describe, it } from "mocha";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

describe("MagnexLiquidityLock", function () {
  it("locks ERC20 LP units for 1827 days and restricts release", async function () {
    const [owner, recipient, other] = await ethers.getSigners();
    const lp = await ethers.deployContract("TestPayment");
    const lock = await ethers.deployContract("MagnexLiquidityLock", [await lp.getAddress(), recipient.address]);
    await lp.approve(await lock.getAddress(), 1000n);
    await lock.deposit(1000n);
    await expect(lock.connect(recipient).release()).to.be.revertedWith("locked");
    await networkHelpers.time.increaseTo(await lock.unlockAt());
    await expect(lock.connect(other).release()).to.be.revertedWith("locked");
    await lock.connect(recipient).release();
    expect(await lp.balanceOf(recipient.address)).to.equal(1000n);
  });
});