import { login } from '../server/auth.js';

/** Vercel function: POST /api/login (logic in server/auth.ts). */
export const POST = (request: Request) => login(request);
