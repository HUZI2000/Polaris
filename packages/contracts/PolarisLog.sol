// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PolarisLog
 * @notice Immutable audit log for Polaris compliance decisions
 * @dev Deployed on Base
 */
contract PolarisLog {

    enum TransactionStatus {
        PENDING_REVIEW,
        APPROVED,
        BLOCKED,
        EXPIRED
    }

    struct LogEntry {
        bytes32 transactionId;
        address agentWallet;
        address userWallet;
        uint256 amount;
        uint8 riskScore;
        uint8 flagCount;
        TransactionStatus status;
        uint256 interceptedAt;
        uint256 resolvedAt;
        address resolvedBy;
    }

    event TransactionIntercepted(
        bytes32 indexed transactionId,
        address indexed agentWallet,
        address indexed userWallet,
        uint256 amount,
        uint8 riskScore,
        uint8 flagCount,
        uint256 timestamp
    );

    event TransactionResolved(
        bytes32 indexed transactionId,
        address indexed resolvedBy,
        TransactionStatus status,
        uint256 timestamp
    );

    mapping(bytes32 => LogEntry) public logs;
    mapping(address => bytes32[]) public userTransactions;
    mapping(address => bytes32[]) public agentTransactions;
    bytes32[] public allTransactions;

    address public owner;
    address public polarisMiddleware;

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyMiddleware() {
        require(msg.sender == polarisMiddleware, "Not middleware");
        _;
    }

    constructor(address _middleware) {
        owner = msg.sender;
        polarisMiddleware = _middleware;
    }

    function logInterception(
        bytes32 transactionId,
        address agentWallet,
        address userWallet,
        uint256 amount,
        uint8 riskScore,
        uint8 flagCount
    ) external onlyMiddleware {
        require(
            logs[transactionId].interceptedAt == 0,
            "Already logged"
        );

        logs[transactionId] = LogEntry({
            transactionId: transactionId,
            agentWallet: agentWallet,
            userWallet: userWallet,
            amount: amount,
            riskScore: riskScore,
            flagCount: flagCount,
            status: TransactionStatus.PENDING_REVIEW,
            interceptedAt: block.timestamp,
            resolvedAt: 0,
            resolvedBy: address(0)
        });

        userTransactions[userWallet].push(transactionId);
        agentTransactions[agentWallet].push(transactionId);
        allTransactions.push(transactionId);

        emit TransactionIntercepted(
            transactionId,
            agentWallet,
            userWallet,
            amount,
            riskScore,
            flagCount,
            block.timestamp
        );
    }

    function logResolution(
        bytes32 transactionId,
        address resolvedBy,
        TransactionStatus status
    ) external onlyMiddleware {
        LogEntry storage entry = logs[transactionId];
        require(entry.interceptedAt != 0, "Not found");
        require(
            entry.status == TransactionStatus.PENDING_REVIEW,
            "Already resolved"
        );

        entry.status = status;
        entry.resolvedAt = block.timestamp;
        entry.resolvedBy = resolvedBy;

        emit TransactionResolved(
            transactionId,
            resolvedBy,
            status,
            block.timestamp
        );
    }

    function getLog(bytes32 transactionId)
        external
        view
        returns (LogEntry memory)
    {
        return logs[transactionId];
    }

    function getTotalTransactions()
        external
        view
        returns (uint256)
    {
        return allTransactions.length;
    }

    function setMiddleware(address _middleware)
        external
        onlyOwner
    {
        polarisMiddleware = _middleware;
    }
}
