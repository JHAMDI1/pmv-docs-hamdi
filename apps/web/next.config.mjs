import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.resolve(__dirname, '../..'),
  },
  transpilePackages: ["@workspace/ui"],
  async rewrites() {
    return [
      {
        source: '/api/search/:path*',
        destination: 'http://localhost:5010/api/search/:path*',
      },
      {
        source: '/api/article/:path*',
        destination: 'http://localhost:5010/api/article/:path*',
      },
      {
        source: '/api/manufacturer/:path*',
        destination: 'http://localhost:5010/api/manufacturer/:path*',
      },
      {
        source: '/api/model/:path*',
        destination: 'http://localhost:5010/api/model/:path*',
      },
    ];
  },
}

export default nextConfig
