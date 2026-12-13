# MAGNEX smart-contract audit snapshot

This public repository contains the current MAGNEX Solidity source and its local test/build files.

## Status

**Draft snapshot; not audited; not ready for deployment.** The presale source still marks unsold-token handling as pending. The project specification also leaves sale dates, TGE, payment asset, treasury multisig, and unsold-token policy unresolved. No public sale or mainnet deployment is authorized.

The free Callisto audit request has not been submitted. Callisto's published process asks projects to submit contracts only when the code is final and ready for deployment.

## Production contract scope

- `contracts/MagnexToken.sol` — fixed-supply MGNX token
- `contracts/MagnexPresale.sol` — paused presale draft
- `contracts/MagnexVesting.sol` — vesting wallet
- `contracts/MagnexLiquidityLock.sol` — ERC-20 liquidity-token lock

`TestPayment.sol` and `TestPayment18.sol` are local test fixtures, not production assets.

## Build and tests

Requirements: Node.js 22.13 or later.

```sh
npm install
npx hardhat compile
npx hardhat test
```

Hardhat is configured for Solidity 0.8.24 and OpenZeppelin Contracts 5.4.0. Testnet deployment requires externally supplied `BNB_TESTNET_RPC_URL` and `BNB_TESTNET_PRIVATE_KEY`; no secrets or deployment credentials are included here.

## Audit disclosure

No independent security audit has been completed. This publication is a source snapshot for audit preparation, not an audit result, investment offer, or claim of production readiness.