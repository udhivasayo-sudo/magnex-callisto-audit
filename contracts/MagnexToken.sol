// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
contract MagnexToken is ERC20, ERC20Burnable {
    uint256 public constant INITIAL_SUPPLY = 1_000_000_000 ether;
    constructor(address treasury) ERC20("MAGNEX", "MGNX") {
        require(treasury != address(0), "Invalid treasury");
        _mint(treasury, INITIAL_SUPPLY);
    }
}