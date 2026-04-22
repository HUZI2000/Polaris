import { Transaction, ComplianceFlag } from '../types';

const SANCTIONED_ADDRESSES = new Set([
  '0x7f367cc41522ce07553e823bf3be79a889debe1b',
  '0xd882cfc20f52f2599d84b8e8d58c7fb62cfe344b',
]);

const SANCTIONED_ENTITIES = [
  'lazarus group',
  'tornado cash',
  'blender.io',
];

export async function checkSanctions(
  transaction: Transaction
): Promise<ComplianceFlag[]> {
  const flags: ComplianceFlag[] = [];

  if (SANCTIONED_ADDRESSES.has(
    transaction.merchant.walletAddress.toLowerCase()
  )) {
    flags.push({
      type: 'SANCTIONED_ADDRESS',
      severity: 'CRITICAL',
      description: 'Wallet address is on sanctions list',
      evidence: transaction.merchant.walletAddress,
    });
  }

  const merchantLower = transaction.merchant.name.toLowerCase();
  for (const entity of SANCTIONED_ENTITIES) {
    if (merchantLower.includes(entity)) {
      flags.push({
        type: 'SANCTIONED_ENTITY',
        severity: 'CRITICAL',
        description: `Matches sanctioned entity: ${entity}`,
        evidence: entity,
      });
    }
  }

  return flags;
}
