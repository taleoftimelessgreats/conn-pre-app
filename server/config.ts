/** Everything the auth layer reads from the environment (see .env.example). */
export function authConfig() {
  const env = process.env;
  return {
    /** initial password, used until someone changes it (then the stored hash wins) */
    password: env.APP_PASSWORD ?? '',
    /** signs session cookies; at least 32 random characters */
    sessionSecret: env.SESSION_SECRET ?? '',
    /** proves you may reset a forgotten password; held by the Connectoi admin */
    recoveryKey: env.RECOVERY_KEY ?? '',
    sessionHours: Number(env.SESSION_HOURS) > 0 ? Number(env.SESSION_HOURS) : 12,
    /** on Vercel's servers (preview or production), as opposed to the local dev server */
    deployed: !!env.VERCEL,
  };
}

export const KEYS = {
  hash: 'auth:password-hash',
  version: 'auth:password-version',
};
