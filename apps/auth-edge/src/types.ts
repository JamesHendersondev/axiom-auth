import type { Logger } from 'pino';

export interface AppBindings {
  databaseUrl: string;
  redisUrl: string;
  appEnv: 'development' | 'production' | 'test';
}

export interface AppVariables {
  traceId: string;
  logger: Logger;
}

export type HonoContext = {
  bindings: AppBindings;
  variables: AppVariables;
};
