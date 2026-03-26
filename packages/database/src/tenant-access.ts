import type { DatabaseInstance } from './connection';
import { AgentRepository } from './repositories/agent.repository';
import { BackupCodeRepository } from './repositories/backup-code.repository';
import { ExportRepository } from './repositories/export.repository';
import { InvitationRepository } from './repositories/invitation.repository';
import { OrganizationRepository } from './repositories/organization.repository';
import { TenantRepository } from './repositories/tenant.repository';
import { UserRepository } from './repositories/user.repository';
import { WebhookRepository } from './repositories/webhook.repository';

export class TenantScope {
  private postCommitHooks: Array<() => Promise<void>> = [];
  private stagedEvents: Array<{ eventName: string; payload: unknown }> = [];

  public readonly users: UserRepository;
  public readonly backupCodes: BackupCodeRepository;
  public readonly tenants: TenantRepository;
  public readonly organizations: OrganizationRepository;
  public readonly invitations: InvitationRepository;
  public readonly webhook: WebhookRepository;
  public readonly exports: ExportRepository;
  public readonly agents: AgentRepository;

  constructor(
    public readonly db: DatabaseInstance,
    readonly tenantId: string,
  ) {
    this.users = new UserRepository(db, tenantId);
    this.backupCodes = new BackupCodeRepository(db);
    this.tenants = new TenantRepository(db);
    this.organizations = new OrganizationRepository(db, tenantId);
    this.invitations = new InvitationRepository(db, tenantId);
    this.webhook = new WebhookRepository(db);
    this.exports = new ExportRepository(db, tenantId);
    this.agents = new AgentRepository(db, tenantId);
  }

  public addPostCommitHook(fn: () => Promise<void>) {
    this.postCommitHooks.push(fn);
  }

  public getHooks() {
    return this.postCommitHooks;
  }

  public queueEvent(eventName: string, payload: unknown) {
    this.stagedEvents.push({ eventName, payload });
  }

  public getStagedEvents() {
    return this.stagedEvents;
  }
}
