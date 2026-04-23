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

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  experimental: {
    externalDir: true,
    optimizePackageImports: ['lucide-react', 'framer-motion', 'geist', '@radix-ui/react-slot'],
    browsersListForNextJs: true,
  },

  images: {
    unoptimized: process.env.NODE_ENV === 'development',
  },

  swcMinifier: true,
} as NextConfig;

export default nextConfig;
