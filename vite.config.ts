import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { legacyAssets } from './scripts/legacy-assets.mjs';
import { buildSite } from './scripts/r2-assets.mjs';
import vercel from './vercel.json' with { type: 'json' };

const root = dirname(fileURLToPath(import.meta.url));
const { redirects } = vercel;
let outputDirectory: string | undefined;

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'gallery-assets',
      configResolved(config) {
        outputDirectory =
          config.command === 'build'
            ? resolve(config.root, config.build.outDir)
            : undefined;
      },
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const [path, query] = (req.url ?? '').split('?');
          const destination = legacyAssets[path.replace(/^\//, '')]?.source;
          if (destination)
            req.url = `/${destination}${query ? `?${query}` : ''}`;
          next();
        });
      },
      configurePreviewServer(server) {
        const routes = new Map(redirects.map((r) => [r.source, r.destination]));
        server.middlewares.use((req, res, next) => {
          const [path, query] = (req.url ?? '').split('?');
          const target = routes.get(path);
          if (!target) return next();
          res.writeHead(307, { Location: target + (query ? '?' + query : '') });
          res.end();
        });
      },
      async writeBundle() {
        if (outputDirectory)
          await buildSite(resolve(root, 'public'), outputDirectory, redirects);
      },
    },
  ],
  base: './',
  build: { copyPublicDir: false, chunkSizeWarningLimit: 1500 },
});
