import pino, { type LoggerOptions } from 'pino';

const isDev = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
const logLevel = (typeof process !== 'undefined' && process.env?.LOG_LEVEL) || 'info';

const options: LoggerOptions = {
  level: logLevel,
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
