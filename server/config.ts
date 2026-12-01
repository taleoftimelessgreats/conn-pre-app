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
    /** hard limit: a sign-in never lasts longer than this, active or not */
    sessionHours: Number(env.SESSION_HOURS) > 0 ? Number(env.SESSION_HOURS) : 12,
    /** inactivity limit: signed out after this many minutes with no activity */
    idleMinutes: Number(env.IDLE_MINUTES) > 0 ? Number(env.IDLE_MINUTES) : 15,
    /** on Vercel's servers (preview or production), as opposed to the local dev server */
    deployed: !!env.VERCEL,
  };
}

/**
 * The browser checks in at most once a minute while the presenter is active, so the
 * server's record of the last activity can lag the real one by up to a minute. The
 * browser signs out at exactly the idle limit; the server allows this much on top.
 */
export const IDLE_GRACE_SEC = 90;

export const KEYS = {
  hash: 'auth:password-hash',
  version: 'auth:password-version',
};
