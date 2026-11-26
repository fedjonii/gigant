import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));

/*
  Two build modes from the same code:
  - `npm run build`        → static export in out/ (any static host; AI finder runs as standard filter search)
  - `npm run build:server` → GIGANT_SERVER=1, Next.js server build for Vercel, which also enables
                             the server-only AI endpoint in src/app/api/ai-search/route.api.ts
*/
const server = process.env.GIGANT_SERVER === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(server ? {} : { output: 'export' }),
  // `.api.ts` files are only routes in server mode, so the static export never sees the AI endpoint
  pageExtensions: server ? ['api.ts', 'tsx', 'ts'] : ['tsx', 'ts'],
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root },
};

export default nextConfig;
