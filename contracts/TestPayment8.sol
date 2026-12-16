// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

// Local-only fixture to verify unsupported payment-token decimal rejection.
contract TestPayment8 is ERC20 {
    constructor() ERC20("Mock Payment 8", "TEST8") {
        _mint(msg.sender, 1_000_000_000 ether);
    }

    function decimals() public pure override returns (uint8) {
        return 8;
    }
}