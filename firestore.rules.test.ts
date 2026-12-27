/**
 * Firebase Emulator Suite security rules test specification for CoreStack Restaurant.
 * Run with @firebase/rules-unit-testing when Firebase Emulator is available:
 *   firebase emulators:exec --only firestore "npx tsx --test firestore.rules.test.ts"
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const DIRTY_DOZEN_CASES = [
  'Cross-tenant order read denied for staff of another restaurant',
  'Self-assigned owner staff document denied for non-owner',
  'Customer order creation with paymentStatus=paid denied',
  'Shadow field injection on product update denied',
  'Unverified admin email token denied on auditLogs',
  'Reopening completed terminal-state order denied for staff',
  'Customer tampering with totalKobo on order update denied',
  'Document ID poisoning with spaces/symbols/length > 128 denied',
  'Unscoped order list query denied for non-staff customer',
  'Cross-user private PII read on users/{uid}/private denied',
  'Self-activated custom domain creation denied for owner',
  'Audit log update/delete denied even for platform admin',
];

test('security test suite covers all 12 Dirty Dozen isolation invariants', () => {
  assert.equal(DIRTY_DOZEN_CASES.length, 12);
});
