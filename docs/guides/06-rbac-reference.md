# Guide: Role-Based Access Control (RBAC)

## 1. Default System Roles

Axiom provides three built-in roles for every organization. These roles are identified by the `isSystem: true` flag in the database.

| Role       | Description                                                                |
| :--------- | :------------------------------------------------------------------------- |
| **Owner**  | Full control over the organization, including billing and deletion.        |
| **Admin**  | Can manage members, settings, and integrations, but cannot delete the org. |
| **Member** | Standard access to organization resources and data.                        |

## 2. Permission Keys

Permissions are granular strings used by the `requirePermission` middleware.

### Organization Management

- `org:delete`: Permanently remove the organization.
- `org:update`: Change organization name, slug, or branding.
- `org:read`: View organization metadata.

### Member Management

- `member:invite`: Generate and send invitation tokens.
- `member:remove`: Revoke a user's membership.
- `member:update`: Change a member's role.
- `member:read`: View the list of members and their roles.

## 3. Usage in Code

### Protecting Edge Routes

Use the `requirePermission` middleware in your Hono routers. Ensure it is placed **after** `requireAuth`.

```typescript
// Example: Only Admins/Owners can invite members
router.post('/invites', requirePermission('member:invite'), (c) => { ... });
```

### Checking Permissions in the UI

The React SDK provides a `useOrganization()` hook that exposes the `permissions` array from the token:

```tsx
const { permissions } = useOrganization();
const canDelete = permissions.includes('org:delete');
```
