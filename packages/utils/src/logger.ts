import pino, { type LoggerOptions } from 'pino';
import { env } from '@/config/env';

const isDev = env.NODE_ENV !== 'production';

const options: LoggerOptions = {
  level: env.LOG_LEVEL || 'info',
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss',
        ignore: 'pid,hostname',
        levelFirst: true,
      },
    },
  }),
};

export const logger = pino(options);
