import fs from 'node:fs';
import path from 'node:path';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { GenericContainer, type StartedTestContainer } from 'testcontainers';

let postgresContainer: StartedPostgreSqlContainer;
let redisContainer: StartedTestContainer;

export const setup = async () => {
  console.log('Starting test containers...');

  postgresContainer = await new PostgreSqlContainer('postgres:16-alpine').start();
  const dbUrl = postgresContainer.getConnectionUri();

  redisContainer = await new GenericContainer('redis:alpine').withExposedPorts(6379).start();
  const redisUrl = `redis://${redisContainer.getHost()}:${redisContainer.getMappedPort(6379)}`;

  const envContent = `DATABASE_URL=${dbUrl}\nREDIS_URL=${redisUrl}`;
  fs.writeFileSync(path.resolve(__dirname, '../.env.test'), envContent);

  console.log('✅ Test containers started and .env.test created.');
};

export const teardown = async () => {
  console.log('Stopping test containers...');

  if (postgresContainer) await postgresContainer.stop();
  if (redisContainer) await redisContainer.stop();

  const envPath = path.resolve(__dirname, '../.env.test');
  if (fs.existsSync(envPath)) {
    fs.unlinkSync(envPath);
  }

  console.log('✅ Test containers stopped and .env.test deleted.');
};

export default { setup, teardown };
