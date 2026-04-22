export interface FraudCheckResult {
  flagged: boolean;
  riskScore: number; // 0-100
  triggers: string[];
  recommendation: "approve" | "review" | "block";
}

export interface TransactionContext {
  amount: string;        // in USD or token units
  amountUSD: number;
  recipientAddress: string;
  agentId: string;
  previousTransactions?: PreviousTransaction[];
  timeOfDay?: number;    // 0-23 hour
  frequency?: number;    // transactions in last hour
}

export interface PreviousTransaction {
  amount: number;
  timestamp: number;
  recipient: string;
  flagged: boolean;
}

// ─── Thresholds ───────────────────────────────────────────────────────────────

const THRESHOLDS = {
  HIGH_VALUE_USD: 10_000,
  MEDIUM_VALUE_USD: 1_000,
  MAX_HOURLY_TX: 10,
  MAX_HOURLY_VOLUME_USD: 50_000,
  VELOCITY_WINDOW_MS: 60 * 60 * 1000, // 1 hour
  ROUND_NUMBER_THRESHOLD: 5,           // flag if last N digits are 0
  STRUCTURING_MARGIN: 0.05,            // within 5% of reporting threshold
};

// ─── Fraud Pattern Checks ─────────────────────────────────────────────────────

function checkHighValue(amountUSD: number): { triggered: boolean; score: number; label: string } {
  if (amountUSD >= THRESHOLDS.HIGH_VALUE_USD) {
    return { triggered: true, score: 40, label: `High-value transaction (
$$
{amountUSD.toLocaleString()})` };
  }
  if (amountUSD >= THRESHOLDS.MEDIUM_VALUE_USD) {
    return { triggered: true, score: 15, label: `Medium-value transaction (
$$
{amountUSD.toLocaleString()})` };
  }
  return { triggered: false, score: 0, label: "" };
}

function checkStructuring(amountUSD: number): { triggered: boolean; score: number; label: string } {
  // Structuring = breaking up large amounts just below reporting thresholds
  const reportingThresholds = [10_000, 3_000, 1_000];
  for (const threshold of reportingThresholds) {
    const diff = threshold - amountUSD;
    if (diff > 0 && diff / threshold <= THRESHOLDS.STRUCTURING_MARGIN) {
      return {
        triggered: true,
        score: 35,
        label: `Possible structuring — ${((1 - diff / threshold) * 100).toFixed(1)}% of 
$$
{threshold.toLocaleString()} threshold`,
      };
    }
  }
  return { triggered: false, score: 0, label: "" };
}

function checkVelocity(
  context: TransactionContext
): { triggered: boolean; score: number; label: string } {
  if (!context.previousTransactions || context.previousTransactions.length === 0) {
    return { triggered: false, score: 0, label: "" };
  }

  const now = Date.now();
  const recentTx = context.previousTransactions.filter(
    (tx) => now - tx.timestamp <= THRESHOLDS.VELOCITY_WINDOW_MS
  );

  if (recentTx.length >= THRESHOLDS.MAX_HOURLY_TX) {
    return {
      triggered: true,
      score: 30,
      label: `High velocity — ${recentTx.length} transactions in last hour`,
    };
  }

  const recentVolume = recentTx.reduce((sum, tx) => sum + tx.amount, 0);
  if (recentVolume >= THRESHOLDS.MAX_HOURLY_VOLUME_USD) {
    return {
      triggered: true,
      score: 35,
      label: `High volume —
$$
{recentVolume.toLocaleString()} in last hour`,
    };
  }

  return { triggered: false, score: 0, label: "" };
}

function checkRoundNumber(amountUSD: number): { triggered: boolean; score: number; label: string } {
  // Suspiciously round numbers can indicate automated fraud
  const str = amountUSD.toString().replace(".", "");
  const trailingZeros = str.length - str.replace(/0+$/, "").length;
  if (trailingZeros >= THRESHOLDS.ROUND_NUMBER_THRESHOLD) {
    return {
      triggered: true,
      score: 10,
      label: `Suspiciously round amount ($${amountUSD})`,
    };
  }
  return { triggered: false, score: 0, label: "" };
}

function checkRepeatRecipient(
  recipientAddress: string,
  previousTransactions?: PreviousTransaction[]
): { triggered: boolean; score: number; label: string } {
  if (!previousTransactions) return { triggered: false, score: 0, label: "" };

  const recipientCount = previousTransactions.filter(
    (tx) => tx.recipient.toLowerCase() === recipientAddress.toLowerCase()
  ).length;

  if (recipientCount >= 5) {
    return {
      triggered: true,
      score: 20,
      label: `Repeat recipient — ${recipientCount} previous transactions to same address`,
    };
  }
  return { triggered: false, score: 0, label: "" };
}

function checkOffHours(timeOfDay?: number): { triggered: boolean; score: number; label: string } {
  if (timeOfDay === undefined) return { triggered: false, score: 0, label: "" };
  // Flag transactions between 2am - 5am
  if (timeOfDay >= 2 && timeOfDay <= 5) {
    return {
      triggered: true,
      score: 10,
      label: `Off-hours transaction (${timeOfDay}:00)`,
    };
  }
  return { triggered: false, score: 0, label: "" };
}

function checkPreviousFlags(
  previousTransactions?: PreviousTransaction[]
): { triggered: boolean; score: number; label: string } {
  if (!previousTransactions) return { triggered: false, score: 0, label: "" };
  const flaggedCount = previousTransactions.filter((tx) => tx.flagged).length;
  if (flaggedCount > 0) {
    return {
      triggered: true,
      score: flaggedCount * 15,
      label: `Agent has ${flaggedCount} previously flagged transaction(s)`,
    };
  }
  return { triggered: false, score: 0, label: "" };
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function checkFraud(context: TransactionContext): FraudCheckResult {
  const checks = [
    checkHighValue(context.amountUSD),
    checkStructuring(context.amountUSD),
    checkVelocity(context),
    checkRoundNumber(context.amountUSD),
    checkRepeatRecipient(context.recipientAddress, context.previousTransactions),
    checkOffHours(context.timeOfDay),
    checkPreviousFlags(context.previousTransactions),
  ];

  const triggered = checks.filter((c) => c.triggered);
  const totalScore = Math.min(100, triggered.reduce((sum, c) => sum + c.score, 0));
  const triggers = triggered.map((c) => c.label);

  let recommendation: "approve" | "review" | "block";
  if (totalScore >= 70) recommendation = "block";
  else if (totalScore >= 30) recommendation = "review";
  else recommendation = "approve";

  return {
    flagged: totalScore >= 30,
    riskScore: totalScore,
    triggers,
    recommendation,
  };
}
