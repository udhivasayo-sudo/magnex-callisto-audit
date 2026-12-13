// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
// Local test fixture only; not a production payment asset.
contract TestPayment is ERC20 {
 constructor() ERC20("Test USD","TUSD") { _mint(msg.sender, 2_000_000e6); }
 function decimals() public pure override returns(uint8) { return 6; }
}