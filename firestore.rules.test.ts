/**
 * Phase 0 Security Verification Specification for Firestore Security Rules.
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated POP creation',
    operation: 'create',
    path: '/pops/pop-unauth',
    auth: null,
    payload: { codigo: 'POP-001' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email write attempt',
    operation: 'create',
    path: '/pops/pop-unverified',
    auth: { uid: 'user-1', emailVerified: false },
    payload: { ownerId: 'user-1', codigo: 'POP-001' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing via ownerId mismatch',
    operation: 'create',
    path: '/pops/pop-spoof',
    auth: { uid: 'attacker-uid', emailVerified: true },
    payload: { ownerId: 'victim-uid', codigo: 'POP-001' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on POP create',
    operation: 'create',
    path: '/pops/pop-shadow',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { ownerId: 'user-1', codigo: 'POP-001', isAdminOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Path variable ID poisoning',
    operation: 'create',
    path: '/pops/invalid$id!with*symbols',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { ownerId: 'user-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized string payload (Denial of Wallet)',
    operation: 'create',
    path: '/pops/pop-huge',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { ownerId: 'user-1', procedimento: 'A'.repeat(12000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client-forged createdAt timestamp',
    operation: 'create',
    path: '/pops/pop-faketime',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { ownerId: 'user-1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable ownerId modification on update',
    operation: 'update',
    path: '/pops/pop-1',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { ownerId: 'user-2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value poisoning with invalid enum status',
    operation: 'update',
    path: '/pops/pop-1',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { status: 'super_aprovado' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal state mutation on archived POP',
    operation: 'update',
    path: '/pops/pop-archived',
    auth: { uid: 'user-1', emailVerified: true },
    payload: { status: 'vigente' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned subcollection execution write',
    operation: 'create',
    path: '/pops/other-users-pop/execucoes/exec-1',
    auth: { uid: 'attacker-uid', emailVerified: true },
    payload: { ownerId: 'attacker-uid', popId: 'other-users-pop', status: 'em_andamento' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-user unscoped collection list scraping',
    operation: 'list',
    path: '/pops',
    auth: { uid: 'attacker-uid', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
];
