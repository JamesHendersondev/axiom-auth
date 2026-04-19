import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',

  transpilePackages: ['@axiom/utils', '@axiom/config'],
};

export default nextConfig;
