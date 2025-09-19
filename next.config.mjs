import path from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = config.resolve.alias || {};
    config.resolve.alias['zephyr-extension-client'] = path.resolve(process.cwd(), 'src/lib/zephyr-extension-client.ts');
    return config;
  },
};

export default nextConfig;
