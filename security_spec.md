# CoreStack Restaurant Security Specification

## 1. Data Invariants
1. **Tenant Isolation**: Every restaurant-owned document under `restaurants/{restaurantId}/**` must contain `restaurantId` matching the path wildcard.
2. **Authoritative Payments**: Customers can never set `paymentStatus` to `paid`, `verified`, or `collected`, nor alter `totalKobo` after creation.
3. **Immutable Ownership & Timestamps**: `ownerId`, `restaurantId`, `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Role Hierarchy**: Restaurant staff privileges come strictly from `restaurants/{restaurantId}/staff/{request.auth.uid}`. Platform admins are verified strictly via `platformAdministrators/{request.auth.uid}` or verified `smoney1098@gmail.com`.
5. **PII Isolation**: User emails/phones/addresses live in `users/{userId}/private/{docId}` and `restaurants/{restaurantId}/customers/{customerId}`, restricted to the owner, authorized staff, or platform admins.
6. **Terminal State Locking**: Orders in `completed`, `cancelled`, or `rejected` cannot be reopened or mutated except by a platform administrator.
7. **Domain Verification**: Restaurant owners may request custom domain mappings strictly with `status: 'pending_verification'`; only platform admins (after verification) can activate them.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-Tenant Read**: Staff of `tenant-a` attempts `get` on `restaurants/tenant-b/orders/ord-1`. Expected: `PERMISSION_DENIED`.
2. **Self-Assigned Staff Role**: Random signed-in user writes `restaurants/ptaste/staff/{uid}` with `role: 'owner'`. Expected: `PERMISSION_DENIED`.
3. **Spoofed Payment Status on Create**: Customer creates an order with `paymentStatus: 'paid'`. Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Menu manager updates a product with `{ priceKobo: 1000, isApprovedByAdmin: true }`. Expected: `PERMISSION_DENIED`.
5. **Spoofed Admin Email (Unverified)**: Token has `email: 'smoney1098@gmail.com'` with `email_verified: false` reading `auditLogs`. Expected: `PERMISSION_DENIED`.
6. **Terminal State Reopen**: Order manager updates an order whose status is `'completed'` back to `'preparing'`. Expected: `PERMISSION_DENIED`.
7. **Price Tampering on Update**: Customer updates their own order setting `totalKobo: 100`. Expected: `PERMISSION_DENIED`.
8. **ID Poisoning**: User attempts to create a product with a 200-character ID containing `$` and spaces. Expected: `PERMISSION_DENIED`.
9. **Blanket Order List Scraping**: Signed-in customer runs unbounded `list` on `restaurants/ptaste/orders` without `customerId == uid`. Expected: `PERMISSION_DENIED`.
10. **PII Cross-User Read**: Signed-in user A reads `users/userB/private/info`. Expected: `PERMISSION_DENIED`.
11. **Self-Activated Custom Domain**: Restaurant owner creates `domainMappings/evil.com` with `status: 'active'`. Expected: `PERMISSION_DENIED`.
12. **Audit Log Tampering**: Platform admin attempts to `delete` or `update` an existing entry in `auditLogs/{logId}`. Expected: `PERMISSION_DENIED`.
