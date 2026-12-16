# MAGNEX smart-contract audit snapshot

This public repository contains the current MAGNEX Solidity source and its local test/build files.

It now also includes the public website and read-only dashboard source (`index.html`, `style.css`, `site.js`, and `dashboard/`). The website and dashboard disclose the proposed 1% buy and 1% sell burn fees. These static files were deployed to https://magnexgroup.tech/ on 2026-12-13; the API and blockchain deployment were unchanged.

## Status

**Draft snapshot; not audited; not ready for deployment.** Unsold MGNX held by the presale contract is locked for 1827 days (five years) from finalization, then releasable only to the immutable treasury; a failed sale locks the remaining presale tokens while refunds remain available. Sale dates, TGE, soft cap, and treasury multisig remain deployment/release decisions. No public sale or mainnet deployment is authorized.

The presale contract starts paused. Unpausing is treasury-only and restricted to local development, BNB testnet (97), or BNB mainnet (56), before the sale end and finalization. This is only a code capability; no presale contract is deployed or sale authorized.

The free Callisto audit request has not been submitted. Callisto's published process asks projects to submit contracts only when the code is final and ready for deployment.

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

Hardhat is configured for Solidity 0.8.24 and OpenZeppelin Contracts 5.4.0. The latest local suite run passed 14 tests, including 6/18-decimal price conversion, 1% AMM buy/sell burns, and 1827-day unsold-token locks on successful and failed sales. Testnet deployment requires externally supplied `BNB_TESTNET_RPC_URL` and `BNB_TESTNET_PRIVATE_KEY`; no secrets or deployment credentials are included here.

BNB mainnet (chain ID 56) is configured as a Hardhat target. The guarded `npm run deploy:mainnet` command requires explicit confirmation and the treasury multisig address. It is pinned to the owner-approved BNB-Peg BSC-USD (USDT) contract `0x55d398326f99059fF775485246999027B3197955` and verifies its 18 decimals on chain. Approved draft defaults are a start time one hour after deployment, 90-day duration, TGE at sale end, $500,000 soft cap, and $1,000,000 hard cap. The price is $0.0025 per MGNX, with 20% claimable at TGE and the rest linear over 365 days. The script deploys MGNX and a paused presale; it does not fund or unpause the sale. The treasury must fund the full 400,000,000 MGNX allocation before activation. The command has not been executed. The fixed price assumes the selected token remains near USD 1 and uses no price oracle. Treasury governance, independent audit, and legal review remain open release gates.

## Audit disclosure

No independent security audit has been completed. This publication is a source snapshot for audit preparation, not an audit result, investment offer, or claim of production readiness.