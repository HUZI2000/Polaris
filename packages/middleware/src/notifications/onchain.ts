import { createPublicClient, createWalletClient, http, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base, baseSepolia } from "viem/chains";
import { ComplianceResult, TransactionStatus } from "../types";

// ─── ABI for PolarisLog.sol ───────────────────────────────────────────────────

const POLARIS_LOG_ABI = parseAbi([
  "function logTransaction(bytes32 transactionId, address agentWallet, address userWallet, uint256 amount, uint8 riskScore, uint8 flagCount) external",
  "function logResolution(bytes32 transactionId, address resolvedBy, uint8 status) external",
  "function getLog(bytes32 transactionId) external view returns (tuple(bytes32 transactionId, address agentWallet, address userWallet, uint256 amount, uint8 riskScore, uint8 flagCount, uint8 status, uint256 interceptedAt, uint256 resolvedAt, address resolvedBy))",
  "event TransactionIntercepted(bytes32 indexed transactionId, address indexed agentWallet, address indexed userWallet, uint256 amount, uint8 riskScore, uint8 flagCount, uint256 timestamp)",
  "event TransactionResolved(bytes32 indexed transactionId, address indexed resolvedBy, uint8 status, uint256 timestamp)",
]);

// ─── Status Mapping ───────────────────────────────────────────────────────────

const STATUS_MAP: Record<TransactionStatus, number> = {
  pending_review: 0,
  approved:       1,
  blocked:        2,
  auto_approved:  1,
  auto_blocked:   2,
};

// ─── Client Setup ─────────────────────────────────────────────────────────────

function getChain() {
  return process.env.POLARIS_NETWORK === "base" ? base : baseSepolia;
}

function getPublicClient() {
  return createPublicClient({
    chain:     getChain(),
    transport: http(process.env.BASE_RPC_URL),
  });
}

function getWalletClient() {
  const pk = process.env.POLARIS_PRIVATE_KEY;
  if (!pk) throw new Error("POLARIS_PRIVATE_KEY not set");

  const account = privateKeyToAccount(`0x${pk.replace(/^0x/, "")}`);
  return createWalletClient({
    account,
    chain:     getChain(),
    transport: http(process.env.BASE_RPC_URL),
  });
}

function getContractAddress(): `0x${string}` {
  const addr = process.env.POLARIS_LOG_CONTRACT;
  if (!addr) throw new Error("POLARIS_LOG_CONTRACT not set");
  return addr as `0x${string}`;
}

// ─── Helper: string ID → bytes32 ─────────────────────────────────────────────

function toBytes32(id: string): `0x${string}` {
  const hex = Buffer.from(id.replace(/-/g, "").slice(0, 32).padEnd(32, "0")).toString("hex");
  return `0x${hex}`;
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export async function logTransactionOnChain(
  result: ComplianceResult,
  agentWallet: string,
  userWallet:  string,
  amountWei:   bigint
): Promise<{ txHash: string } | null> {
  if (!process.env.POLARIS_PRIVATE_KEY || !process.env.POLARIS_LOG_CONTRACT) {
    console.warn("[Polaris] On-chain logging skipped — env vars missing");
    return null;
  }

  try {
    const wallet   = getWalletClient();
    const contract = getContractAddress();

    const txHash = await wallet.writeContract({
      address:      contract,
      abi:          POLARIS_LOG_ABI,
      functionName: "logTransaction",
      args: [
        toBytes32(result.transactionId),
        agentWallet as `0x${string}`,
        userWallet  as `0x${string}`,
        amountWei,
        result.riskScore,
        result.flags.length,
      ],
    });

    console.log(`[Polaris] On-chain log tx: ${txHash}`);
    return { txHash };
  } catch (err) {
    console.error("[Polaris] On-chain log failed:", err);
    return null;
  }
}

export async function resolveTransactionOnChain(
  transactionId: string,
  resolvedBy:    string,
  status:        TransactionStatus
): Promise<{ txHash: string } | null> {
  if (!process.env.POLARIS_PRIVATE_KEY || !process.env.POLARIS_LOG_CONTRACT) {
    return null;
  }

  try {
    const wallet   = getWalletClient();
    const contract = getContractAddress();

    const txHash = await wallet.writeContract({
      address:      contract,
      abi:          POLARIS_LOG_ABI,
      functionName: "logResolution",
      args: [
        toBytes32(transactionId),
        resolvedBy as `0x${string}`,
        STATUS_MAP[status],
      ],
    });

    console.log(`[Polaris] On-chain resolution tx: ${txHash}`);
    return { txHash };
  } catch (err) {
    console.error("[Polaris] On-chain resolution failed:", err);
    return null;
  }
}

export async function getOnChainLog(transactionId: string) {
  try {
    const client   = getPublicClient();
    const contract = getContractAddress();

    const log = await client.readContract({
      address:      contract,
      abi:          POLARIS_LOG_ABI,
      functionName: "getLog",
      args:         [toBytes32(transactionId)],
    });

    return log;
  } catch (err) {
    console.error("[Polaris] On-chain read failed:", err);
    return null;
  }
}
