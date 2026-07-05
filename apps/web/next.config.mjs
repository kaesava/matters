/* eslint-disable no-undef */
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load the correct .env based on NODE_ENV, default to .env.development
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';
dotenv.config({ path: path.resolve(__dirname, '../../', envFile) });

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@matters/core',
    '@matters/db',
    '@matters/i18n',
    '@matters/types',
    '@matters/ui',
    '@matters/design-tokens',
    '@matters/cap-clients',
  ],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      react: path.resolve(__dirname, '../../node_modules/react'),
      'react-dom': path.resolve(__dirname, '../../node_modules/react-dom'),
    };
    return config;
  },
  turbopack: {
    resolveAlias: {
      react: '../../node_modules/react',
      'react-dom': '../../node_modules/react-dom',
    },
  },
};

export default nextConfig;
