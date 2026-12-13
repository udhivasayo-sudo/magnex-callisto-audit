// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";

interface IMagnexAmmPair {
    function token0() external view returns (address);
    function token1() external view returns (address);
}

// Development source only. Not audited or deployed.
// Trading fees are burned directly when transfers touch a registered V2-style AMM pair.
contract MagnexToken is ERC20, ERC20Burnable {
    uint256 public constant INITIAL_SUPPLY = 1_000_000_000 ether;
    uint256 public constant BUY_FEE_BPS = 100; // 1%
    uint256 public constant SELL_FEE_BPS = 100; // 1%
    uint256 private constant BPS_DENOMINATOR = 10_000;

    address public immutable treasury;
    mapping(address => bool) public automatedMarketMakerPairs;

    event AMMPairRegistered(address indexed pair);
    event TradeFeeBurned(
        address indexed from,
        address indexed to,
        uint256 amount,
        uint256 feeBps
    );

    constructor(address treasury_) ERC20("MAGNEX", "MGNX") {
        require(treasury_ != address(0), "Invalid treasury");
        treasury = treasury_;
        _mint(treasury_, INITIAL_SUPPLY);
    }

    // Treasury may register a V2-style pair once. The fee rate cannot be changed,
    // and registered pairs cannot be removed.
    function registerAMMPair(address pair) external {
        require(msg.sender == treasury, "Not treasury");
        require(pair != address(0) && pair.code.length > 0, "Invalid pair");
        require(!automatedMarketMakerPairs[pair], "Pair already registered");

        address token0 = IMagnexAmmPair(pair).token0();
        address token1 = IMagnexAmmPair(pair).token1();
        require(token0 == address(this) || token1 == address(this), "Not MGNX pair");

        automatedMarketMakerPairs[pair] = true;
        emit AMMPairRegistered(pair);
    }

    function _update(address from, address to, uint256 amount) internal override {
        if (from != address(0) && to != address(0)) {
            bool isBuy = automatedMarketMakerPairs[from];
            bool isSell = automatedMarketMakerPairs[to];
            uint256 feeBps;
            if (isBuy) feeBps += BUY_FEE_BPS;
            if (isSell) feeBps += SELL_FEE_BPS;

            if (feeBps != 0) {
                uint256 fee = (amount * feeBps) / BPS_DENOMINATOR;
                if (fee != 0) {
                    super._update(from, address(0), fee);
                    emit TradeFeeBurned(from, to, fee, feeBps);
                    amount -= fee;
                }
            }
        }

        super._update(from, to, amount);
    }
}
