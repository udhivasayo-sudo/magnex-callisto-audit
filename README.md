# MAGNEX smart-contract audit snapshot

This public repository contains the current MAGNEX Solidity source, deployment helpers, and local tests.

It also includes the public website and read-only dashboard source. The website and dashboard disclose the proposed 1% buy and 1% sell burn fees. The static website was deployed to https://magnexgroup.tech/ on 2026-12-13; the API and blockchain deployment were unchanged.

## Status

**Presale closed. Source is not independently audited. No BNB mainnet contract or sale has been deployed.** The approved draft terms, payment asset, and owner-selected treasury address are reflected in the guarded deployment helper. The helper checks for an active Safe multisig before deployment. The latest BNB RPC check returned no contract code for the selected treasury address, so deployment is currently blocked until an active Safe address is provided.

The sale contract starts paused. Unsold MGNX held by the presale contract is locked for 1827 days (five years) from finalization, then releasable only to the immutable treasury. If the sale fails, buyer refunds remain available.

## Production contract scope

- `contracts/MagnexToken.sol` — fixed-supply MGNX with fixed 1% buy and 1% sell burn fees
- `contracts/MagnexPresale.sol` — paused presale draft
- `contracts/MagnexVesting.sol` — vesting wallet
- `contracts/MagnexLiquidityLock.sol` — ERC-20 liquidity-token lock

`TestPayment.sol`, `TestPayment8.sol`, `TestPayment18.sol`, and `TestAmmPair.sol` are test fixtures, not production assets.

## Trading fees

- A 1% buy fee is burned when MGNX transfers from a registered V2-style AMM pair.
- A 1% sell fee is burned when MGNX transfers to a registered V2-style AMM pair.
- A transfer between two registered pairs incurs both fees (2% total).
- Wallet-to-wallet transfers and presale distributions are untaxed.
- The treasury can register V2-style pairs; fee rates are fixed in code and registered pairs cannot be removed.
- Register the initial pair after adding initial liquidity. Later liquidity operations involving a registered pair are taxed.
- Use fee-on-transfer-compatible V2 swap methods and allow for the burn fee in slippage. PancakeSwap V3 and limit orders do not support fee-on-transfer tokens.

## Build and tests

Requirements: Node.js 22.13 or later.

A guarded testnet helper is available as `npm run activate:testnet`. It requires `BNB_TESTNET_RPC_URL`, `BNB_TESTNET_PRIVATE_KEY`, and `TEST_PRESALE_ADDRESS`; it only runs on BNB testnet, verifies treasury authorization and full token funding, and cannot activate a mainnet presale.

```sh
npm install
npx hardhat compile
npx hardhat test
```

Hardhat is configured for Solidity 0.8.24 and OpenZeppelin Contracts 5.4.0. The latest local suite run passed 14 tests, including 6/18-decimal price conversion, 1% AMM buy/sell burns, and 1827-day unsold-token locks on successful and failed sales. No deployment credentials are included here.

## BNB mainnet deployment configuration

The guarded `npm run deploy:mainnet` command targets BNB mainnet (chain ID 56), requires explicit deployment confirmation, and pins the owner-approved BNB-Peg BSC-USD (USDT) contract `0x55d398326f99059fF775485246999027B3197955`. It verifies that the payment token reports 18 decimals and that treasury `0xfe2056B27e9A75f1B3572D725A17B7F563BA00A0` is a deployed Safe multisig with at least two owners and a threshold of at least two. The latest BNB `eth_getCode` check for this address returned `0x` (no contract code), so the helper will refuse deployment until this is changed to an active Safe address.

Approved draft defaults are $0.0025 per MGNX, 500,000 USDT soft cap, 1,000,000 USDT hard cap, a start time one hour after deployment, 90-day duration, TGE at sale end, and 20% claimable at TGE with the rest linear over 365 days. The script deploys MGNX and a paused presale; it does not fund or unpause the sale. The treasury must transfer the full 400,000,000 MGNX allocation before activation. The fixed price assumes the selected payment token stays near USD 1 and uses no price oracle.

The command has not been executed. Treasury governance, independent audit, legal review, and mainnet release approval remain open. Do not send private keys or wallet seed phrases.

## Audit disclosure

No independent security audit has been completed. This is a source snapshot for review, not an audit result, investment offer, or claim of production readiness.
