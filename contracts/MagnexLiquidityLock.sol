// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
// ERC20 LP positions only; not suitable for NFT liquidity positions.
contract MagnexLiquidityLock is ReentrancyGuard {
 using SafeERC20 for IERC20;
 IERC20 public immutable lpToken;
 address public immutable beneficiary;
 uint256 public unlockAt;
 constructor(IERC20 lp, address recipient) {
  require(address(lp).code.length>0 && recipient!=address(0),"parameters");
  lpToken=lp; beneficiary=recipient;
 }
 function deposit(uint256 amount) external nonReentrant {
  require(unlockAt==0 && amount>0,"deposit");
  unlockAt=block.timestamp+1827 days;
  uint256 beforeBalance=lpToken.balanceOf(address(this));
  lpToken.safeTransferFrom(msg.sender,address(this),amount);
  require(lpToken.balanceOf(address(this))-beforeBalance==amount,"amount");
 }
 function release() external nonReentrant {
  require(msg.sender==beneficiary && unlockAt!=0 && block.timestamp>=unlockAt,"locked");
  lpToken.safeTransfer(beneficiary,lpToken.balanceOf(address(this)));
 }
}