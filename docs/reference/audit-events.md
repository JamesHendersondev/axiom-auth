# Audit Event Dictionary

This document defines the standard events captured by the Audit Log Service. All events are derived from the `AxiomEvent` enum in `@axiom/config`.

## Tenant Events

| Event Name                | Description                             | Metadata Keys             |
| :------------------------ | :-------------------------------------- | :------------------------ |
| `TENANT.CREATED`          | A new workspace was initialized.        | `slug`, `ownerId`         |
| `TENANT.BRANDING_UPDATED` | UI customization settings were changed. | `primaryColor`, `logoUrl` |

## Authentication Events

| Event Name             | Description                                 | Metadata Keys                |
| :--------------------- | :------------------------------------------ | :--------------------------- | --- |
| `USER.REGISTERED`      | A new user account was created.             | `email`, `provider`          |
| `USER.LOGIN_SUCCESS`   | A user successfully authenticated.          | `ip`, `userAgent`, `method`  |
| `USER.MFA_ENABLED`     | A user activated TOTP protection.           | `factorId`                   |
| `MAGIC_LINK_REQUESTED` | A user requested a passwordless login link. | `email`, `token`, `tenantId` |     |

## Organization Events

| Event Name             | Description                        | Metadata Keys     |
| :--------------------- | :--------------------------------- | :---------------- |
| `ORGANIZATION.CREATED` | A new B2B organization was formed. | `orgId`, `slug`   |
| `ORG_INVITE.CREATED`   | An invitation was sent to a user.  | `email`, `roleId` |

## Security Alerts

| Event Name       | Description                                          | Metadata Keys         |
| :--------------- | :--------------------------------------------------- | :-------------------- |
| `SECURITY.ALERT` | Suspicious activity detected (e.g., Session Hijack). | `reason`, `ipAddress` |

## Agent & M2M Events

| Event Name           | Description                                | Metadata Keys               |
| :------------------- | :----------------------------------------- | :-------------------------- |
| `AGENT.CREATED`      | A new machine identity was provisioned.    | `agentId`, `createdById`    |
| `AGENT_TOKEN.ISSUED` | A successful Client Credentials handshake. | `agentId`, `clientId`, `ip` |
| `AGENT.KEY_ROTATED`  | A new secret was generated for an agent.   | `agentId`, `keyId`          |
