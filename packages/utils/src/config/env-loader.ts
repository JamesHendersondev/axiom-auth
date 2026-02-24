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
  const nodeEnv = process.env.NODE_ENV?.toLowerCase();

  if (nodeEnv === 'production' || nodeEnv === 'prod') return 'production';
  if (nodeEnv === 'test' || nodeEnv === 'testing') return 'test';
  return 'development';
};

export const loadEnv = (options: EnvLoaderOptions = {}): dotenv.DotenvConfigOutput => {
  const env = options.env ?? detectEnvironment();
  const override = options.override ?? true;
  const isExplicitEnv = options.env !== undefined;

  const envFileName = ENV_FILE_MAP[env];
  const envFilePath = path.resolve(__dirname, BASE_PATH, envFileName);

  if (!fs.existsSync(envFilePath)) {
    if (env === 'test') {
      if (!process.env.NODE_ENV) {
        process.env.NODE_ENV = env;
      }
      return { parsed: {} };
    }

    if (isExplicitEnv) {
      throw new Error(`Environment file not found: ${envFilePath}`);
    }

    if (!process.env.NODE_ENV) {
      process.env.NODE_ENV = env;
    }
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
    throw new Error(`Failed to load ${envFileName}: ${result.error.message}`);
  }

  if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = env;
  }

  return result;
};

export const getEnvironment = (): Environment => {
  return detectEnvironment();
};

export const isProduction = (): boolean => {
  return detectEnvironment() === 'production';
};

export const isDevelopment = (): boolean => {
  return detectEnvironment() === 'development';
};

export const isTest = (): boolean => {
  return detectEnvironment() === 'test';
};
