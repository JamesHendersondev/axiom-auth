import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../../'),

  transpilePackages: ['@axiom/utils', '@axiom/config'],

  productionBrowserSourceMaps: true,

  eslint: {
    ignoreDuringBuilds: true,
  },

  experimental: {
    externalDir: true,
  },

  images: {
    unoptimized: process.env.NODE_ENV === 'development',
  },
} as NextConfig;

export default nextConfig;
