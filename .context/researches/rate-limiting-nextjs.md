# Rate Limiting in Next.js (Self-Hosted, No External Services)

> Researched: 2026-04-04
> Context: Homey — Next.js 16 App Router, PostgreSQL, Docker Compose, single-user self-hosted

---

## Key Finding: Next.js 16 Unlocked Middleware

Next.js 16 made the **Node.js runtime for middleware stable** (`export const runtime = 'nodejs'` in `middleware.ts`). Previously middleware was Edge-only, blocking use of `ioredis`, `pg`, etc. This changes the landscape significantly for self-hosted apps.

---

## Approaches Compared

| Approach | Survives Restart | Multi-Instance | Complexity | Best For |
|----------|:---:|:---:|:---:|---|
| **In-memory (Map/LRU)** | No | No | Minimal | Single-user, single-instance apps |
| **Local Redis + rate-limiter-flexible** | Yes | Yes | Medium | Multi-instance, production-grade |
| **PostgreSQL-backed** (rate-limiter-flexible) | Yes | Yes | Low | Apps already running PG, low traffic |
| **Next.js Middleware** | Depends on store | Depends on store | Medium | Centralized entry point for all routes |
| **Better Auth built-in** | Depends on config | Depends on config | Zero | Auth endpoints (already available) |
| **Nginx reverse proxy** | Yes | Yes | Medium | DDoS/IP-level protection |

---

## Approach 1: In-Memory Rate Limiting (Map / LRU Cache)

Store request counts in a JavaScript `Map` keyed by IP address (or user ID), with timestamps. Expired entries are cleaned up periodically via `setInterval` or lazily on access.

```typescript
// lib/rate-limit.ts — simplified pattern
const store = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const record = store.get(key);
  if (!record || now > record.resetTime) {
    store.set(key, { count: 1, resetTime: now + windowMs });
    return false; // not limited
  }
  record.count++;
  return record.count > limit; // true = blocked
}
```

**Pros:**
- Zero dependencies, zero infrastructure
- Extremely fast (nanosecond lookups)
- Perfect for single-process, single-user apps

**Cons:**
- State is lost on server restart or redeployment
- Does not work across multiple Node.js processes or containers
- Memory grows unbounded without cleanup logic (must implement TTL eviction)

**When it breaks:** Multiple processes (e.g., `pm2 cluster mode`, multiple Docker containers behind a load balancer). Also breaks in serverless environments.

---

## Approach 2: Local Redis + rate-limiter-flexible

Add a Redis container to `docker-compose.yml`. Use `rate-limiter-flexible` with `RateLimiterRedis` backed by `ioredis`.

### Docker Compose addition:

```yaml
services:
  redis:
    image: redis:7-alpine
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 3

volumes:
  redis-data:
```

### Application code:

```typescript
// lib/rate-limit.ts
import Redis from 'ioredis';
import { RateLimiterRedis, RateLimiterMemory } from 'rate-limiter-flexible';

const redisClient = new Redis({
  host: process.env.REDIS_HOST || 'redis',
  port: 6379,
  enableOfflineQueue: false,
});

// Insurance: fall back to memory if Redis is down
const memoryFallback = new RateLimiterMemory({
  points: 10,
  duration: 60,
});

export const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  points: 100,
  duration: 60,
  inMemoryBlockOnConsumed: 101,
  inMemoryBlockDuration: 60,
  insuranceLimiter: memoryFallback,
});
```

**Pros:**
- Survives server restarts
- Works across multiple processes/containers
- Insurance strategy (auto-fallback to in-memory if Redis goes down)
- Supports multiple algorithms (fixed window, sliding window, token bucket)
- Battle-tested library (7k+ GitHub stars)

**Cons:**
- Adds operational complexity (another Docker service)
- Overkill for a single-user app
- Redis is another potential failure point (mitigated by insurance limiter)

---

## Approach 3: PostgreSQL-Based Rate Limiting (No Redis Needed)

`rate-limiter-flexible` provides `RateLimiterPostgres`, storing counters directly in PostgreSQL. Zero additional infrastructure since Homey already runs PG.

```typescript
import { Pool } from 'pg';
import { RateLimiterPostgres } from 'rate-limiter-flexible';

const pool = new Pool({ /* existing PG config */ });

const rateLimiter = new RateLimiterPostgres({
  storeClient: pool,
  storeType: 'pool',
  tableName: 'rate_limits',
  points: 100,
  duration: 60,
});
// Note: must wait for table creation before using
```

**Pros:**
- No additional infrastructure — reuses existing PostgreSQL
- Survives restarts
- Works across multiple instances

**Cons:**
- Slower than Redis (~7.5ms per check vs sub-millisecond)
- Adds write load to your primary database
- Table auto-creation requires a ready callback

---

## Approach 4: Next.js Middleware-Based Rate Limiting

With Next.js 16, middleware can use the Node.js runtime, unlocking direct Redis/PG connections.

```typescript
// middleware.ts
export const config = {
  matcher: ['/api/:path*', '/((?!_next/static|_next/image|favicon.ico).*)'],
};

export const runtime = 'nodejs'; // Stable in Next.js 16

export async function middleware(request: NextRequest) {
  const isServerAction = request.headers.has('Next-Action');
  const isApiRoute = request.nextUrl.pathname.startsWith('/api');

  if (isServerAction || isApiRoute) {
    const ip = request.headers.get('x-forwarded-for') || request.ip || 'unknown';
    // apply rate limiting logic here
  }
  return NextResponse.next();
}
```

**Gotcha:** Middleware can fire 100+ times per page load if the matcher is too broad (GitHub Discussion #58633). Be specific with matchers.

**Server Action detection:** Server Actions POST to the page URL with a `Next-Action` header — must detect this explicitly.

---

## Approach 5: Better Auth Built-In Rate Limiting

Better Auth ships with built-in rate limiting for all auth endpoints.

```typescript
// auth.ts
export const auth = betterAuth({
  rateLimit: {
    window: 10,  // seconds
    max: 100,    // requests per window
    customRules: {
      '/two-factor/verify': { window: 10, max: 3 },
      '/sign-in/email': { window: 60, max: 5 },
    },
  },
});
```

**Pros:** Zero additional code for auth endpoints, sensible defaults.
**Cons:** Only covers auth routes. Known issue: rate limiting may apply globally when enabled (GitHub Issue #4497).

---

## Approach 6: Nginx Reverse Proxy

Put Nginx in front of Next.js in Docker Compose.

```nginx
http {
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    server {
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://nextjs:3000;
        }
    }
}
```

**Pros:** Blocks abuse before reaching Node.js, extremely efficient.
**Cons:** Cannot rate-limit based on user ID/session. Server Actions route as POST to `/` — Nginx rules scoped to `/api/` miss them.

---

## Recommended Strategy for Homey

1. **Better Auth built-in** — already available, covers auth endpoints for free
2. **In-memory rate limiting** — simplest for single-user, single-instance. A `Map` with TTL cleanup or `RateLimiterMemory` from `rate-limiter-flexible`
3. **PostgreSQL-backed** (optional upgrade) — if persistence is needed without adding Redis, `RateLimiterPostgres` reuses existing DB
4. **Skip Redis** — unnecessary for single-user, single-instance use case

---

## Sources

### Tutorials & Case Studies
- [FreeCodeCamp: In-Memory Rate Limiter in Next.js](https://www.freecodecamp.org/news/how-to-build-an-in-memory-rate-limiter-in-nextjs/) — Full implementation with fixed-window algorithm and Artillery load testing
- [LogRocket: Rate Limiting in Next.js with Redis](https://blog.logrocket.com/set-up-rate-limiting-next-js-redis/) — Step-by-step Redis + Next.js integration
- [DZone: Caching and Rate-Limiting With Redis and Next.js](https://dzone.com/articles/caching-rate-limiting-redis-nextjs) — Redis-based caching and rate limiting patterns
- [Peerlist: How to Implement Rate Limiting in Next.js](https://peerlist.io/blog/engineering/how-to-implement-rate-limiting-in-nextjs) — Overview of multiple approaches
- [DEV.to: 4 Best Rate Limiting Solutions for Next.js](https://dev.to/ethanleetech/4-best-rate-limiting-solutions-for-nextjs-apps-2024-3ljj) — Comparison of express-rate-limit, Upstash, Arcjet, and Unkey
- [James Perkins: Rate Limiting in Next.js](https://www.jamesperkins.dev/post/rate-limiting-nextjs/) — Quick setup guide
- [Medium: Rate Limiting Techniques in Next.js](https://medium.com/@jigsz6391/rate-limiting-techniques-in-next-js-with-examples-4ec436de6dff) — Multiple algorithm implementations
- [Arcjet Blog: Next.js Server Action Security](https://blog.arcjet.com/next-js-server-action-security/) — Rate limiting Server Actions specifically

### Next.js 16 Middleware Runtime
- [Medium: Node.js Middleware Runtime in Next.js 16](https://medium.com/@mernstackdevbykevin/node-js-middleware-runtime-in-next-js-16-now-stable-what-this-means-for-your-full-stack-apps-d8f1660f4193) — Explains the shift from Edge to Node.js runtime
- [David Tran: Next.js Middleware Full Node.js Access](https://www.davidtran.dev/blogs/nextjs-middleware-full-nodejs-access) — Practical guide

### Community Discussions
- [next.js #62557: Rate limit Server Actions via middleware](https://github.com/vercel/next.js/discussions/62557) — `Next-Action` header detection and middleware response limitations
- [next.js #12134: Rate limiting](https://github.com/vercel/next.js/discussions/12134) — Long-running discussion with multiple approaches
- [next.js #79579: Combining Middleware and API Rate Limiting](https://github.com/vercel/next.js/discussions/79579) — Production patterns
- [next.js #46722: Switchable Runtime for Middleware](https://github.com/vercel/next.js/discussions/46722) — Historical context on Edge-only middleware
- [next.js #58633: Middleware fires 100+ times per page load](https://github.com/vercel/next.js/discussions/58633) — Important gotcha

### Library References
- [rate-limiter-flexible Wiki: Overall Example](https://github.com/animir/node-rate-limiter-flexible/wiki/Overall-example) — Redis + memory insurance pattern
- [rate-limiter-flexible Wiki: PostgreSQL](https://github.com/animir/node-rate-limiter-flexible/wiki/PostgreSQL) — PostgreSQL backend setup
- [rate-limiter-flexible Wiki: Insurance Strategy](https://github.com/animir/node-rate-limiter-flexible/wiki/Insurance-Strategy) — Fallback from Redis to memory
- [Better Auth: Rate Limit docs](https://better-auth.com/docs/concepts/rate-limit) — Built-in auth rate limiting config
- [better-auth #4497: Rate limiting applies globally](https://github.com/better-auth/better-auth/issues/4497) — Known limitation

### Algorithm Deep-Dives
- [Redis.io: Build 5 Rate Limiters](https://redis.io/learn/howtos/ratelimiting) — Fixed window, sliding window, token bucket, leaky bucket, sliding window counter
- [Neon: Rate Limiting in Postgres](https://neon.com/guides/rate-limiting) — Pure PostgreSQL approach
- [token-bucket-postgres](https://github.com/fafl/token-bucket-postgres) — PL/pgSQL token bucket implementation
