import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
const standaloneDir = path.join(appDir, '.next', 'standalone');

try {
  console.log('🚀 Starting existing standalone server...');
  const serverPath = path.join(standaloneDir, 'apps', 'axiom-console', 'server.js');

  execSync(`node ${serverPath}`, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: '3000',
      NEXT_PREFLIGHT_CHECK: 'true',
    },
  });
} catch (error) {
  console.error('❌ Error during start:', error.message);
  process.exit(1);
}
