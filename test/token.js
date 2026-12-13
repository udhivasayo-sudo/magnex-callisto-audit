import { expect } from "chai";
import { describe, it } from "mocha";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("MagnexToken", function () {
  it("mints fixed supply and supports transfers and burns", async function () {
    const [treasury, user] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [treasury.address]);
    const supply = ethers.parseEther("1000000000");
    expect(await token.totalSupply()).to.equal(supply);
    expect(await token.balanceOf(treasury.address)).to.equal(supply);
    await token.transfer(user.address, ethers.parseEther("10"));
    await token.connect(user).burn(ethers.parseEther("2"));
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("8"));
    expect(await token.totalSupply()).to.equal(supply - ethers.parseEther("2"));
  });

  it("rejects zero treasury", async function () {
    await expect(ethers.deployContract("MagnexToken", [ethers.ZeroAddress]))
      .to.be.revertedWith("Invalid treasury");
  });
});