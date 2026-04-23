import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
const nextDir = path.join(appDir, '.next');
const standaloneDir = path.join(nextDir, 'standalone');

try {
  console.log(`📂 Working Directory: ${appDir}`);

  console.log('🗑️  Cleaning .next folder...');
  fs.rmSync(nextDir, { recursive: true, force: true });

  console.log('🏗️  Building Next.js app...');
  execSync('pnpm build', {
    cwd: appDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      NEXT_PUBLIC_NODE_ENV: 'production',
      NEXT_PRIVATE_LOCAL_SKIP_CHECK: '1',
      ADBLOCK: 'true',
      CI: '1',
    },
  });

  console.log('📂 Copying static assets...');
  const staticSrc = path.join(nextDir, 'static');
  const staticDest = path.join(standaloneDir, 'apps', 'axiom-console', '.next', 'static');
  fs.mkdirSync(staticDest, { recursive: true });
  fs.cpSync(staticSrc, staticDest, { recursive: true });

  console.log('🖼️  Copying public assets...');
  const publicSrc = path.join(appDir, 'public');
  const publicDest = path.join(standaloneDir, 'apps', 'axiom-console', 'public');
  fs.mkdirSync(publicDest, { recursive: true });
  fs.cpSync(publicSrc, publicDest, { recursive: true });

  console.log('🚀 Starting standalone server...');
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
  console.error('❌ Error during localStart:', error.message);
  process.exit(1);
}
