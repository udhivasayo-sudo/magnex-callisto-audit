import { expect } from "chai";
import { describe, it } from "mocha";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

describe("MagnexVesting", function () {
  it("locks before cliff and releases linearly afterwards", async function () {
    const [owner, beneficiary] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [owner.address]);
    const start = (await networkHelpers.time.latest()) + 100;
    const wallet = await ethers.deployContract("MagnexVesting", [beneficiary.address, start, 1000]);
    const amount = ethers.parseEther("1000");
    await token.transfer(await wallet.getAddress(), amount);
    expect(await wallet["vestedAmount(address,uint64)"](await token.getAddress(), start - 1)).to.equal(0);
    expect(await wallet["vestedAmount(address,uint64)"](await token.getAddress(), start + 500)).to.equal(amount / 2n);
    await networkHelpers.time.increaseTo(start + 1000);
    await wallet["release(address)"](await token.getAddress());
    expect(await token.balanceOf(beneficiary.address)).to.equal(amount);
  });

  it("blocks beneficiary reassignment", async function () {
    const [owner, beneficiary] = await ethers.getSigners();
    const wallet = await ethers.deployContract("MagnexVesting", [beneficiary.address, (await networkHelpers.time.latest()) + 100, 1000]);
    await expect(wallet.connect(beneficiary).transferOwnership(owner.address))
      .to.be.revertedWith("Beneficiary locked");
    await expect(wallet.connect(beneficiary).renounceOwnership())
      .to.be.revertedWith("Beneficiary locked");
  });
});