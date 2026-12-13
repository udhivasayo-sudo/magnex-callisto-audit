// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "@openzeppelin/contracts/finance/VestingWallet.sol";
contract MagnexVesting is VestingWallet {
    constructor(address beneficiary, uint64 cliffEnd, uint64 vestingDuration)
        VestingWallet(beneficiary, cliffEnd, vestingDuration)
    {
        require(beneficiary != address(0), "Invalid beneficiary");
        require(vestingDuration > 0, "Invalid duration");
    }
    function transferOwnership(address) public pure override {
        revert("Beneficiary locked");
    }
    function renounceOwnership() public pure override {
        revert("Beneficiary locked");
    }
}