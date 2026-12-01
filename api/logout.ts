import { logout } from '../server/auth.js';

/** Vercel function: POST /api/logout (logic in server/auth.ts). */
export const POST = (request: Request) => logout(request);
