import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { legacyAssets } from './scripts/legacy-assets.mjs';
import { buildSite, checkObjects } from './scripts/r2-assets.mjs';

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'gallery-assets',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const [path, query] = (req.url ?? '').split('?');
          const destination = legacyAssets[path.replace(/^\//, '')]?.source;
          if (destination)
            req.url = `/${encodeURI(destination)}${query ? `?${query}` : ''}`;
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          const request = new URL(req.url ?? '/', 'http://localhost');
          const target = legacyAssets[request.pathname.slice(1)]?.url;
          if (!target) return next();
          const destination = new URL(target);
          for (const [key, value] of request.searchParams)
            if (!destination.searchParams.has(key))
              destination.searchParams.append(key, value);
          res.writeHead(307, { Location: destination.href });
          res.end();
        });
      },
      async writeBundle({ dir }) {
        const files = await buildSite(resolve(root, 'public'), dir);
        if (process.env.CHECK_R2 === '1') await checkObjects(files);
      },
    },
  ],
  base: './',
  build: { copyPublicDir: false, chunkSizeWarningLimit: 1500 },
});
