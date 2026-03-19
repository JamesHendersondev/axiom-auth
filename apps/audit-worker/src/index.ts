import 'reflect-metadata';
import { logger } from '@axiom/utils';
import * as dotenv from 'dotenv';

dotenv.config();

const bootstrap = async () => {
  logger.info('🏗️ Axiom Audit Worker starting...');

  try {
    logger.info('🚀 Audit Worker initialized and listening for events.');
  } catch (error) {
    logger.error({ err: error }, '❌ Failed to start Audit Worker');
    process.exit(1);
  }
};

bootstrap();
