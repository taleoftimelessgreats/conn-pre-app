/**
 * Shared state for authentication: the password hash, the password version (bumped
 * on every change so old sessions stop working) and rate-limit counters.
 *
 * Production uses Redis over HTTPS (Upstash, which is also what Vercel's KV / Redis
 * integration provisions). Without it, an in-memory store is used: fine for local
 * development, but on Vercel every function instance would have its own memory, so
 * password changes and rate limits would not be shared. The API refuses password
 * changes in production when no persistent store is configured.
 */

export interface Store {
  readonly persistent: boolean;
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  del(key: string): Promise<void>;
  /** Increments a counter; the first increment starts a window of `ttlSec` seconds. */
  incr(key: string, ttlSec: number): Promise<number>;
  /** Seconds until the key expires (0 if it does not exist or has no expiry). */
  ttl(key: string): Promise<number>;
}

class RedisRestStore implements Store {
  readonly persistent = true;
  constructor(
    private url: string,
    private token: string,
  ) {}

  private async cmd(...args: (string | number)[]): Promise<unknown> {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!res.ok) throw new Error(`auth store: HTTP ${res.status}`);
    const body = (await res.json()) as { result?: unknown; error?: string };
    if (body.error) throw new Error(`auth store: ${body.error}`);
    return body.result;
  }

  async get(key: string) {
    const r = await this.cmd('GET', key);
    return r === null || r === undefined ? null : String(r);
  }
  async set(key: string, value: string) {
    await this.cmd('SET', key, value);
  }
  async del(key: string) {
    await this.cmd('DEL', key);
  }
  async incr(key: string, ttlSec: number) {
    const n = Number(await this.cmd('INCR', key));
    if (n === 1) await this.cmd('EXPIRE', key, ttlSec);
    return n;
  }
  async ttl(key: string) {
    return Math.max(0, Number(await this.cmd('TTL', key)));
  }
}

class MemoryStore implements Store {
  readonly persistent = false;
  private data = new Map<string, { v: string; exp?: number }>();

  private live(key: string) {
    const e = this.data.get(key);
    if (e && e.exp !== undefined && e.exp <= Date.now()) {
      this.data.delete(key);
      return undefined;
    }
    return e;
  }
  async get(key: string) {
    return this.live(key)?.v ?? null;
  }
  async set(key: string, value: string) {
    this.data.set(key, { v: value });
  }
  async del(key: string) {
    this.data.delete(key);
  }
  async incr(key: string, ttlSec: number) {
    const e = this.live(key);
    const n = (e ? Number(e.v) : 0) + 1;
    this.data.set(key, { v: String(n), exp: e?.exp ?? Date.now() + ttlSec * 1000 });
    return n;
  }
  async ttl(key: string) {
    const e = this.live(key);
    return e?.exp ? Math.ceil((e.exp - Date.now()) / 1000) : 0;
  }
}

const g = globalThis as unknown as { __connectoiAuthStore?: Store };

export function getStore(): Store {
  if (g.__connectoiAuthStore) return g.__connectoiAuthStore;
  const env = process.env;
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  g.__connectoiAuthStore = url && token ? new RedisRestStore(url, token) : new MemoryStore();
  return g.__connectoiAuthStore;
}
