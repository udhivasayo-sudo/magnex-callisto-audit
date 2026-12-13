// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

// Local regression fixture only; this 18-decimal asset must not be accepted as presale payment.
contract TestPayment18 is ERC20 {
    constructor() ERC20("Test 18 Decimal", "T18") {
        _mint(msg.sender, 2_000_000 ether);
    }
}