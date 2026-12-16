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
    const [treasury] = await ethers.getSigners();
    await expect(ethers.deployContract("MagnexToken", [ethers.ZeroAddress]))
      .to.be.revertedWith("Invalid treasury");
  });

  it("burns 1% on buys and sells and 2% between registered pairs", async function () {
    const [treasury, buyer] = await ethers.getSigners();
    const token = await ethers.deployContract("MagnexToken", [treasury.address]);
    const stable = await ethers.deployContract("TestPayment");
    const tokenAddress = await token.getAddress();
    const pairA = await ethers.deployContract("TestAmmPair", [tokenAddress, await stable.getAddress()]);
    const pairB = await ethers.deployContract("TestAmmPair", [tokenAddress, await stable.getAddress()]);
    const pairAAddress = await pairA.getAddress();
    const pairBAddress = await pairB.getAddress();
    const supply = ethers.parseEther("1000000000");

    await token.transfer(pairAAddress, ethers.parseEther("1000"));
    await token.registerAMMPair(pairAAddress);
    await token.registerAMMPair(pairBAddress);
    await expect(token.connect(buyer).registerAMMPair(pairAAddress))
      .to.be.revertedWith("Not treasury");

    await expect(pairA.send(tokenAddress, buyer.address, ethers.parseEther("100")))
      .to.emit(token, "TradeFeeBurned")
      .withArgs(pairAAddress, buyer.address, ethers.parseEther("1"), 100);
    expect(await token.balanceOf(buyer.address)).to.equal(ethers.parseEther("99"));
    expect(await token.totalSupply()).to.equal(supply - ethers.parseEther("1"));

    await expect(token.connect(buyer).transfer(pairAAddress, ethers.parseEther("50")))
      .to.emit(token, "TradeFeeBurned")
      .withArgs(buyer.address, pairAAddress, ethers.parseEther("0.5"), 100);
    expect(await token.balanceOf(pairAAddress)).to.equal(ethers.parseEther("949.5"));
    expect(await token.balanceOf(buyer.address)).to.equal(ethers.parseEther("49"));

    await expect(pairA.send(tokenAddress, pairBAddress, ethers.parseEther("100")))
      .to.emit(token, "TradeFeeBurned")
      .withArgs(pairAAddress, pairBAddress, ethers.parseEther("2"), 200);
    expect(await token.balanceOf(pairBAddress)).to.equal(ethers.parseEther("98"));
    expect(await token.totalSupply()).to.equal(supply - ethers.parseEther("3.5"));
  });
});