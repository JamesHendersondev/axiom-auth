import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const nextDir = path.join(root, '.next');
const standaloneDir = path.join(nextDir, 'standalone');

try {
  console.log('🗑️  Cleaning .next folder...');
  fs.rmSync(nextDir, { recursive: true, force: true });

  console.log('🏗️  Building Next.js app...');
  execSync('next build', { stdio: 'inherit' });

  console.log('📂 Copying static assets...');
  const staticSrc = path.join(nextDir, 'static');
  const staticDest = path.join(standaloneDir, '.next', 'static');
  fs.mkdirSync(staticDest, { recursive: true });
  fs.cpSync(staticSrc, staticDest, { recursive: true });

  console.log('🖼️  Copying public assets...');
  const publicSrc = path.join(root, 'public');
  const publicDest = path.join(standaloneDir, 'public');
  fs.mkdirSync(publicDest, { recursive: true });
  fs.cpSync(publicSrc, publicDest, { recursive: true });

  console.log('🚀 Starting standalone server...');
  execSync('node .next/standalone/server.js', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Build failed:', error);
  process.exit(1);
}
