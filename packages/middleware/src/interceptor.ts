import { checkSanctions } from './compliance/sanctions';
import { checkUserRules } from './compliance/rules';
import {
  Transaction,
  ComplianceResult,
  ComplianceFlag,
  UserRules,
} from './types';

export async function interceptTransaction(
  transaction: Transaction
): Promise<ComplianceResult> {
  console.log(`Polaris intercepting ${transaction.id}`);

  const rules: UserRules = {
    userId: transaction.userId,
    dailySpendingLimit: 100,
    perTransactionLimit: 50,
    blockedCategories: [],
    blockedMerchants: [],
    allowedMerchants: [],
    requireApprovalAbove: 10,
  };

  const dailySpent = 0;

  const [sanctionFlags, ruleFlags] = await Promise.all([
    checkSanctions(transaction),
    checkUserRules(transaction, rules, dailySpent),
  ]);

  const allFlags = [...sanctionFlags, ...ruleFlags];
  const riskScore = calculateRiskScore(allFlags);

  const result: ComplianceResult = {
    approved: false,
    riskScore,
    flags: allFlags,
    requiresUserApproval: true,
    reason:
      allFlags.length > 0
        ? `${allFlags.length} flag(s) detected`
        : 'Awaiting user approval',
  };

  return result;
}

function calculateRiskScore(flags: ComplianceFlag[]): number {
  if (flags.length === 0) return 0;

  const scores = {
    LOW: 10,
    MEDIUM: 25,
    HIGH: 50,
    CRITICAL: 100,
  };

  const total = flags.reduce(
    (sum, flag) => sum + scores[flag.severity],
    0
  );

  return Math.min(100, total);
}
