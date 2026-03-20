import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';

export type Environment = 'development' | 'test' | 'production';

interface EnvLoaderOptions {
  env?: Environment;
  override?: boolean;
}

const findRootEnv = (startDir: string, fileName: string): string | null => {
  let current = startDir;
  while (current !== path.parse(current).root) {
    const candidate = path.join(current, fileName);
    if (fs.existsSync(candidate)) return candidate;
    current = path.dirname(current);
  }
  return null;
};

export const detectEnvironment = (): Environment => {
  const nodeEnv = globalThis.process?.env?.NODE_ENV?.toLowerCase();
  if (nodeEnv === 'production' || nodeEnv === 'prod') return 'production';
  if (nodeEnv === 'test' || nodeEnv === 'testing') return 'test';
  return 'development';
};

const setProcessEnv = (key: string, value: string) => {
  if (globalThis.process?.env) {
    (process.env as Record<string, string | undefined>)[key] = value;
  }
};

export const loadEnv = (options: EnvLoaderOptions = {}): dotenv.DotenvConfigOutput => {
  const env = options.env ?? detectEnvironment();
  const envFileName = env === 'test' ? '.env.test' : '.env';

  const envFilePath = findRootEnv(process.cwd(), envFileName);

  if (!envFilePath) {
    setProcessEnv('NODE_ENV', env);
    return { parsed: {} };
  }

  const result = dotenv.config({
    path: envFilePath,
    override: options.override ?? true,
    quiet: true,
  });

  if (result.error && globalThis.process?.release?.name === 'node') {
    throw new Error(`Failed to load ${envFileName}: ${result.error.message}`);
  }

  setProcessEnv('NODE_ENV', env);
  return result;
};

export const getEnvironment = (): Environment => detectEnvironment();
export const isProduction = (): boolean => detectEnvironment() === 'production';
export const isDevelopment = (): boolean => detectEnvironment() === 'development';
export const isTest = (): boolean => detectEnvironment() === 'test';
