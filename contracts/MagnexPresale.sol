// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";

contract MagnexPresale is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable payment;
    IERC20 public immutable token;
    address public immutable treasury;
    uint256 public immutable start;
    uint256 public immutable end;
    uint256 public immutable tge;
    uint256 public immutable softCap;
    uint256 public immutable HARD_CAP;
    uint256 public immutable PAYMENT_TO_TOKEN_RATE;
    uint8 public immutable paymentDecimals;

    uint256 public constant ALLOCATION = 400_000_000e18;
    uint256 public constant UNSOLD_LOCK_DURATION = 1827 days;

    uint256 public raised;
    bool public paused = true;
    bool public finalized;
    bool public successful;
    uint256 public unsoldTokens;
    uint256 public unsoldUnlockAt;
    bool public unsoldReleased;

    mapping(address => uint256) public paid;
    mapping(address => uint256) public claimed;

    event PauseChanged(bool paused);
    event Purchased(address indexed buyer, uint256 paymentAmount, uint256 tokenAmount);
    event Finalized(bool successful, uint256 amountRaised);
    event UnsoldTokensLocked(uint256 amount, uint256 unlockAt);
    event UnsoldTokensReleased(address indexed treasury, uint256 amount);
    event Refunded(address indexed buyer, uint256 paymentAmount);
    event Claimed(address indexed buyer, uint256 tokenAmount);
    event Withdrawn(address indexed treasury, uint256 paymentAmount);

    constructor(
        IERC20 p,
        IERC20 t,
        address tr,
        uint256 s,
        uint256 e,
        uint256 g,
        uint256 cap
    ) {
        require(
            address(p).code.length > 0 &&
                address(t).code.length > 0 &&
                address(p) != address(t) &&
                tr != address(0),
            "addresses"
        );

        uint8 pDecimals = IERC20Metadata(address(p)).decimals();
        require(
            (pDecimals == 6 || pDecimals == 18) &&
                IERC20Metadata(address(t)).decimals() == 18,
            "decimals"
        );
        require(s > block.timestamp && e > s && g >= e, "parameters");

        uint256 hardCap = 1_000_000 * 10 ** uint256(pDecimals);
        require(cap > 0 && cap <= hardCap, "parameters");

        payment = p;
        token = t;
        treasury = tr;
        start = s;
        end = e;
        tge = g;
        softCap = cap;
        paymentDecimals = pDecimals;
        HARD_CAP = hardCap;
        PAYMENT_TO_TOKEN_RATE = 400 * 10 ** uint256(18 - pDecimals);
    }

    function setPaused(bool value) external {
        require(msg.sender == treasury, "treasury");
        require(
            value ||
                ((block.chainid == 31337 || block.chainid == 97 || block.chainid == 56) &&
                    block.timestamp < end &&
                    !finalized),
            "activation"
        );
        paused = value;
        emit PauseChanged(value);
    }

    function buy(uint256 amount) external nonReentrant {
        require(
            !paused &&
                block.timestamp >= start &&
                block.timestamp < end &&
                amount > 0 &&
                raised + amount <= HARD_CAP,
            "sale"
        );
        require(token.balanceOf(address(this)) >= ALLOCATION, "funding");

        uint256 beforeBalance = payment.balanceOf(address(this));
        payment.safeTransferFrom(msg.sender, address(this), amount);
        require(payment.balanceOf(address(this)) - beforeBalance == amount, "payment");

        paid[msg.sender] += amount;
        raised += amount;
        emit Purchased(msg.sender, amount, amount * PAYMENT_TO_TOKEN_RATE);
    }

    function finalize() external {
        require(!finalized && block.timestamp >= end, "finalize");
        finalized = true;
        successful = raised >= softCap;

        uint256 soldTokens = successful ? raised * PAYMENT_TO_TOKEN_RATE : 0;
        uint256 remaining = ALLOCATION - soldTokens;
        unsoldTokens = Math.min(remaining, token.balanceOf(address(this)));
        unsoldUnlockAt = block.timestamp + UNSOLD_LOCK_DURATION;

        emit UnsoldTokensLocked(unsoldTokens, unsoldUnlockAt);
        emit Finalized(successful, raised);
    }

    function refund() external nonReentrant {
        require(finalized && !successful, "refund");
        uint256 amount = paid[msg.sender];
        require(amount > 0, "empty");
        paid[msg.sender] = 0;
        payment.safeTransfer(msg.sender, amount);
        emit Refunded(msg.sender, amount);
    }

    function claim() external nonReentrant {
        require(finalized && successful && block.timestamp >= tge, "claim");
        uint256 total = paid[msg.sender] * PAYMENT_TO_TOKEN_RATE;
        uint256 initial = total / 5;
        uint256 vested = initial +
            Math.mulDiv(total - initial, Math.min(block.timestamp - tge, 365 days), 365 days);
        uint256 amount = vested - claimed[msg.sender];
        require(amount > 0, "empty");
        claimed[msg.sender] = vested;
        token.safeTransfer(msg.sender, amount);
        emit Claimed(msg.sender, amount);
    }

    function releaseUnsoldTokens() external nonReentrant {
        require(
            finalized &&
                !unsoldReleased &&
                unsoldTokens > 0 &&
                block.timestamp >= unsoldUnlockAt,
            "locked"
        );
        unsoldReleased = true;
        uint256 amount = unsoldTokens;
        token.safeTransfer(treasury, amount);
        emit UnsoldTokensReleased(treasury, amount);
    }

    function withdraw() external nonReentrant {
        require(finalized && successful && msg.sender == treasury, "treasury");
        uint256 amount = payment.balanceOf(address(this));
        payment.safeTransfer(treasury, amount);
        emit Withdrawn(treasury, amount);
    }
}