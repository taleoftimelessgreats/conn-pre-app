import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin } from 'vite';
import { changePassword, heartbeat, login, logout, resetPassword, session } from './auth.js';
import { hasValidSession } from './session.js';

/**
 * `npm run dev` behaves like the deployed site: the same /api handlers run inside
 * the Vite dev server, and the presentation page is gated behind sign-in. Secrets
 * come from .env.local (see .env.example). Production uses api/*.ts + middleware.ts.
 */

const ROUTES: Record<string, (r: Request) => Promise<Response>> = {
  '/api/login': login,
  '/api/logout': logout,
  '/api/change-password': changePassword,
  '/api/reset-password': resetPassword,
  '/api/session': session,
  '/api/heartbeat': heartbeat,
};

async function toRequest(req: IncomingMessage): Promise<Request> {
  const method = req.method ?? 'GET';
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v);
    else if (Array.isArray(v)) headers.set(k, v.join(', '));
  }
  if (!headers.has('x-forwarded-for')) headers.set('x-forwarded-for', req.socket.remoteAddress ?? 'local');
  let body: Buffer | undefined;
  if (method !== 'GET' && method !== 'HEAD') {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    body = Buffer.concat(chunks);
  }
  return new Request(`http://${req.headers.host}${req.url ?? '/'}`, { method, headers, body });
}

async function send(res: ServerResponse, r: Response) {
  res.statusCode = r.status;
  r.headers.forEach((v, k) => res.setHeader(k, v));
  const cookies = r.headers.getSetCookie();
  if (cookies.length) res.setHeader('set-cookie', cookies);
  res.end(Buffer.from(await r.arrayBuffer()));
}

export function authDevServer(): Plugin {
  return {
    name: 'connectoi-auth-dev',
    apply: 'serve',
    configResolved(config) {
      const env = loadEnv(config.mode, config.root, '');
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const path = (req.url ?? '/').split('?')[0];
          const route = ROUTES[path];
          if (route) return await send(res, await route(await toRequest(req)));
          if ((path === '/' || path === '/index.html') && !(await hasValidSession(await toRequest(req)))) {
            res.statusCode = 302;
            res.setHeader('location', '/login.html');
            return res.end();
          }
          next();
        } catch (err) {
          next(err);
        }
      });
    },
  };
}
