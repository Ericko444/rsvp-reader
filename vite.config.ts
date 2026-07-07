import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'http'

// Dev-only middleware that mounts api/extract.ts directly, so `npm run dev`
// works standalone without needing the Vercel CLI (which requires login).
// Production still runs api/extract.ts as a real Vercel serverless function.
function apiDevMiddleware(): Plugin {
  return {
    name: 'api-dev-middleware',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/extract', async (req: IncomingMessage, res: ServerResponse) => {
        const mod = await server.ssrLoadModule('/api/extract.ts');
        const handler = mod.default;

        const url = new URL(req.url ?? '', 'http://localhost');
        const query: Record<string, string> = {};
        url.searchParams.forEach((value, key) => {
          query[key] = value;
        });

        const vercelReq = Object.assign(req, { query });
        const vercelRes = Object.assign(res, {
          status(code: number) {
            res.statusCode = code;
            return vercelRes;
          },
          json(body: unknown) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(body));
          },
        });

        await handler(vercelReq, vercelRes);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDevMiddleware()],
})
