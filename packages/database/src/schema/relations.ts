import { relations } from 'drizzle-orm';
import { agentKeys, agents } from './agents';
import { backupCodes, identities, mfaFactors, sessions } from './auth';
import { exportJobs } from './exports';
import { organizationMembers, organizations, roles } from './organizations';
import { outbox } from './outbox';
import { apiKeys, plans, tenantOauthConfigs, tenants } from './tenants';
import { users } from './users';
import { tenantWebhooks } from './webhooks';

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, { fields: [users.tenantId], references: [tenants.id] }),
  identities: many(identities),
  mfaFactors: many(mfaFactors),
  backupCodes: many(backupCodes),
  organizationMembers: many(organizationMembers),
  createdAgents: many(agents),
}));

export const identitiesRelations = relations(identities, ({ one }) => ({
  user: one(users, { fields: [identities.userId], references: [users.id] }),
}));

export const outboxRelations = relations(outbox, ({ one }) => ({
  tenant: one(tenants, { fields: [outbox.tenantId], references: [tenants.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const mfaFactorsRelations = relations(mfaFactors, ({ one }) => ({
  user: one(users, { fields: [mfaFactors.userId], references: [users.id] }),
}));

export const backupCodesRelations = relations(backupCodes, ({ one }) => ({
  user: one(users, { fields: [backupCodes.userId], references: [users.id] }),
}));

export const tenantOauthConfigsRelations = relations(tenantOauthConfigs, ({ one }) => ({
  tenant: one(tenants, { fields: [tenantOauthConfigs.tenantId], references: [tenants.id] }),
}));

export const tenantsRelations = relations(tenants, ({ one, many }) => ({
  plan: one(plans, {
    fields: [tenants.planId],
    references: [plans.id],
  }),
  users: many(users),
  oauthConfigs: many(tenantOauthConfigs),
  apiKeys: many(apiKeys),
  organizations: many(organizations),
  webhooks: many(tenantWebhooks),
  export: many(exportJobs),
  agents: many(agents),
}));

export const tenantWebhooksRelations = relations(tenantWebhooks, ({ one }) => ({
  tenant: one(tenants, { fields: [tenantWebhooks.tenantId], references: [tenants.id] }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  tenant: one(tenants, { fields: [apiKeys.tenantId], references: [tenants.id] }),
}));

export const organizationsRelations = relations(organizations, ({ many, one }) => ({
  tenant: one(tenants, { fields: [organizations.tenantId], references: [tenants.id] }),
  organizationMembers: many(organizationMembers),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  user: one(users, { fields: [organizationMembers.userId], references: [users.id] }),
  organization: one(organizations, {
    fields: [organizationMembers.organizationId],
    references: [organizations.id],
  }),
  role: one(roles, { fields: [organizationMembers.roleId], references: [roles.id] }),
}));

export const plansRelations = relations(plans, ({ many }) => ({
  tenants: many(tenants),
}));

export const exportJobsRelations = relations(exportJobs, ({ one }) => ({
  tenants: one(tenants, { fields: [exportJobs.tenantId], references: [tenants.id] }),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  tenant: one(tenants, { fields: [agents.tenantId], references: [tenants.id] }),
  creator: one(users, { fields: [agents.createdById], references: [users.id] }),
  keys: many(agentKeys),
}));

export const agentKeysRelations = relations(agentKeys, ({ one }) => ({
  agent: one(agents, { fields: [agentKeys.agentId], references: [agents.id] }),
}));
