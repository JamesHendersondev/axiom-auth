import pino, { type LoggerOptions } from 'pino';
import { env } from '@/config/env';
import { isDevelopment } from './config/env-loader';

const options: LoggerOptions = {
  level: env.LOG_LEVEL || 'info',
  ...(isDevelopment() && {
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
