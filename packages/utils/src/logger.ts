import pino, { type LoggerOptions } from 'pino';

const logLevel = (typeof process !== 'undefined' && process.env?.LOG_LEVEL) || 'info';

const env = process.env?.NODE_ENV;
const isPretty = env === 'development' || env === 'test';

const options: LoggerOptions = {
  level: logLevel,
  ...(isPretty && {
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
