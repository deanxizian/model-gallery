import { legacyAssets } from './scripts/legacy-assets.mjs';

export const config = {
  framework: 'vite',
  installCommand: 'pnpm install --frozen-lockfile',
  buildCommand: 'pnpm test && pnpm build',
  outputDirectory: 'dist',
  redirects: Object.keys(legacyAssets)
    .filter((path) => legacyAssets[path].url)
    .sort()
    .map((path) => ({
      source: '/' + path,
      destination: legacyAssets[path].url,
      permanent: false,
    })),
};
