# Security Specification — RegulaPOP (Sistema de POP Hospitalar)

## 1. Data Invariants

1. **Ownership Isolation**: Every `/pops/{popId}` document is strictly scoped to `ownerId == request.auth.uid`. Unauthenticated users and non-owners receive `PERMISSION_DENIED` on `get`, `list`, `create`, `update`, and `delete`.
2. **Master Gate on Subcollections**: Every `/pops/{popId}/execucoes/{execucaoId}` document requires parent `/pops/{popId}` to exist and belong to `request.auth.uid`, and `popId` in document data must equal the path wildcard `popId`.
3. **Verified Identity**: All write operations mandate `request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: `ownerId`, `createdAt`, and `popId` (on executions) cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create and update) must strictly equal `request.time`.
5. **Terminal State Locking**:
   - Once a POP reaches `status == 'arquivado'`, no further updates are allowed.
   - Once a FlowExecution reaches `status == 'concluido'`, no further updates are allowed.
6. **Strict Schema & Size Bounds**: Every string field enforces exact `minLength`/`maxLength` limits synchronized with `firebase-blueprint.json`, `hasAll`/`hasOnly` on create, and `affectedKeys().hasOnly(...)` on every update action branch.
7. **Path Variable Hardening**: Single-document operations validate `popId` and `execucaoId` against `^[a-zA-Z0-9_\-]+$` with max length 128.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Malicious Payload / Condition | Expected Result |
|---|--------------|-------------|-------------------------------|-----------------|
| 1 | Unauthenticated Read/Write | `/pops/pop-1` | `auth == null` creating/reading a POP | `PERMISSION_DENIED` |
| 2 | Email Spoofing (Unverified) | `/pops/pop-1` | `email_verified: false` creating a POP | `PERMISSION_DENIED` |
| 3 | Identity Spoofing | `/pops/pop-1` | `ownerId: "victim-uid"` while authenticated as `"attacker-uid"` | `PERMISSION_DENIED` |
| 4 | Shadow / Ghost Field Injection | `/pops/pop-1` | Valid POP create payload + `{ isApprovedByDirector: true }` | `PERMISSION_DENIED` |
| 5 | ID Poisoning | `/pops/../../admin$bad` | Invalid characters or >128 char document ID | `PERMISSION_DENIED` |
| 6 | Denial of Wallet (Oversized String) | `/pops/pop-1` | `procedimento` string exceeding `10000` chars | `PERMISSION_DENIED` |
| 7 | Fake Client Timestamp | `/pops/pop-1` | `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` | `PERMISSION_DENIED` |
| 8 | Owner Takeover on Update | `/pops/pop-1` | Update changing `ownerId` or `createdAt` | `PERMISSION_DENIED` |
| 9 | Value Poisoning on Update | `/pops/pop-1` | Update setting `status: "hacked_status"` or `codigo: 12345` | `PERMISSION_DENIED` |
| 10 | Terminal State Bypass | `/pops/pop-archived` | Update attempting to modify a POP with `existing().status == 'arquivado'` | `PERMISSION_DENIED` |
| 11 | Orphaned Subcollection Write | `/pops/nonexistent/execucoes/ex-1` | Creating execution under non-existent or non-owned parent POP | `PERMISSION_DENIED` |
| 12 | Blanket Query Scraping | `/pops` | Authenticated user running unbounded `list` without `where('ownerId', '==', uid)` | `PERMISSION_DENIED` |
