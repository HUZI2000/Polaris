export interface Transaction {
  id: string;
  agentId: string;
  userId: string;
  walletAddress: string;
  amount: number;
  currency: string;
  merchant: {
    name: string;
    url: string;
    category: string;
    walletAddress: string;
  };
  description: string;
  timestamp: Date;
  metadata: Record<string, unknown>;
}

export interface ComplianceResult {
  approved: boolean;
  riskScore: number;
  flags: ComplianceFlag[];
  requiresUserApproval: boolean;
  reason?: string;
}

export interface ComplianceFlag {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  evidence?: string;
}

export interface UserRules {
  userId: string;
  dailySpendingLimit: number;
  perTransactionLimit: number;
  blockedCategories: string[];
  blockedMerchants: string[];
  allowedMerchants: string[];
  requireApprovalAbove: number;
}

export type TransactionStatus =
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'BLOCKED'
  | 'EXPIRED';
