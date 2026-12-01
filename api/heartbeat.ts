import { heartbeat } from '../server/auth.js';

/** Vercel function: POST /api/heartbeat (logic in server/auth.ts). */
export const POST = (request: Request) => heartbeat(request);
