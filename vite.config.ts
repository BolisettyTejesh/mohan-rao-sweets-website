import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Local dev-mode middleware so `/api/*` routes execute our serverless handlers
 * directly inside `npm run dev` without needing `vercel dev`.
 */
function localApiPlugin(): Plugin {
  return {
    name: 'mrs-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (!urlPath.startsWith('/api/')) {
          return next();
        }
        const routeName = urlPath.replace(/^\/api\//, '').replace(/\/$/, '');
        const allowed = new Set([
          'catalog',
          'orders',
          'orders-upi',
          'admin-auth',
          'admin-products',
          'admin-orders',
        ]);
        if (!allowed.has(routeName)) {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: 'Not found' }));
          return;
        }
        try {
          const mod = await server.ssrLoadModule(`/api/${routeName}.ts`);
          await mod.default(req, res);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Local API error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
