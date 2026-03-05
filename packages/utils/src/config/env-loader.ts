import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';

type Environment = 'development' | 'test' | 'production';

interface EnvLoaderOptions {
  env?: Environment;
  override?: boolean;
}

const ENV_FILE_MAP: Record<Environment, string> = {
  development: '.env',
  test: '.env.test',
  production: '.env.production',
};

const BASE_PATH = '../../../../';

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
  const override = options.override ?? true;
  const isExplicitEnv = options.env !== undefined;
  const envFileName = ENV_FILE_MAP[env];

  let envFilePath: string;
  try {
    envFilePath = path.resolve(__dirname, BASE_PATH, envFileName);
  } catch {
    return { parsed: {} };
  }

  if (typeof fs !== 'undefined' && fs.existsSync?.(envFilePath) === false) {
    if (env === 'test') {
      setProcessEnv('NODE_ENV', env);
      return { parsed: {} };
    }
    if (isExplicitEnv) {
      throw new Error(`Environment file not found: ${envFilePath}`);
    }
    setProcessEnv('NODE_ENV', env);
    return { parsed: {} };
  }

  const result = dotenv.config({
    path: envFilePath,
    override,
    debug: false,
    encoding: 'utf8',
    quiet: true,
  });

  if (result.error) {
    if (globalThis.process?.release?.name === 'node') {
      throw new Error(`Failed to load ${envFileName}: ${result.error.message}`);
    }
    return { parsed: {} };
  }

  setProcessEnv('NODE_ENV', env);
  return result;
};

export const getEnvironment = (): Environment => detectEnvironment();
export const isProduction = (): boolean => detectEnvironment() === 'production';
export const isDevelopment = (): boolean => detectEnvironment() === 'development';
export const isTest = (): boolean => detectEnvironment() === 'test';
