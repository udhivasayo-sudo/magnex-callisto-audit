// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ITestPairToken {
    function transfer(address to, uint256 amount) external returns (bool);
}

// Local test helper that models a V2 pair holding and sending MGNX.
contract TestAmmPair {
    address public immutable token0;
    address public immutable token1;

    constructor(address token0_, address token1_) {
        token0 = token0_;
        token1 = token1_;
    }

    function send(address token, address recipient, uint256 amount) external {
        require(ITestPairToken(token).transfer(recipient, amount), "transfer");
    }
}