import { Transaction, ComplianceFlag, UserRules } from '../types';

export async function checkUserRules(
  transaction: Transaction,
  rules: UserRules,
  dailySpent: number
): Promise<ComplianceFlag[]> {
  const flags: ComplianceFlag[] = [];

  if (transaction.amount > rules.perTransactionLimit) {
    flags.push({
      type: 'SPENDING_LIMIT_EXCEEDED',
      severity: 'HIGH',
      description: `Amount 
$$
{transaction.amount} exceeds per-tx limit of
$$
{rules.perTransactionLimit}`,
      evidence: `Limit: ${rules.perTransactionLimit}`,
    });
  }

  if (dailySpent + transaction.amount > rules.dailySpendingLimit) {
    flags.push({
      type: 'SPENDING_LIMIT_EXCEEDED',
      severity: 'HIGH',
      description: `Would exceed daily limit of $${rules.dailySpendingLimit}`,
      evidence: `Daily spent: ${dailySpent}`,
    });
  }

  if (rules.blockedCategories.includes(
    transaction.merchant.category.toLowerCase()
  )) {
    flags.push({
      type: 'BLOCKED_CATEGORY',
      severity: 'HIGH',
      description: `Category "${transaction.merchant.category}" is blocked`,
      evidence: transaction.merchant.category,
    });
  }

  if (rules.blockedMerchants.some(
    (m) =>
      transaction.merchant.name.toLowerCase().includes(m.toLowerCase()) ||
      transaction.merchant.url.toLowerCase().includes(m.toLowerCase())
  )) {
    flags.push({
      type: 'BLOCKED_MERCHANT',
      severity: 'HIGH',
      description: `Merchant "${transaction.merchant.name}" is blocked`,
      evidence: transaction.merchant.name,
    });
  }

  if (rules.allowedMerchants.length > 0) {
    const isAllowed = rules.allowedMerchants.some(
      (m) =>
        transaction.merchant.name.toLowerCase().includes(m.toLowerCase()) ||
        transaction.merchant.url.toLowerCase().includes(m.toLowerCase())
    );
    if (!isAllowed) {
      flags.push({
        type: 'UNKNOWN_MERCHANT',
        severity: 'MEDIUM',
        description: `"${transaction.merchant.name}" not on approved list`,
        evidence: transaction.merchant.name,
      });
    }
  }

  return flags;
}
