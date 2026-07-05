import fastify from 'fastify';
import rawBody from 'fastify-raw-body';
import cors from '@fastify/cors';
import { clerkPlugin, getAuth } from '@clerk/fastify';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './router';
import { Context, logger } from '@matters/core';
import { db } from '@matters/db';
import { randomUUID } from 'crypto';
import { serve } from 'inngest/fastify';
import { inngest } from './inngest/client';
import {
  syncUserCreated,
  syncOrganizationCreated,
  syncOrganizationMembershipCreated,
  syncOrganizationDeleted,
  syncOrganizationMembershipDeleted,
} from './inngest/functions/clerk-sync';
import clerkWebhooks from './routes/webhooks/clerk';
import stripeWebhooks from './routes/webhooks/stripe';

const server = fastify({
  logger: true,
});

// Register CORS
server.register(cors, {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});

// Register Clerk
server.register(clerkPlugin, {
  publishableKey: (process.env.CLERK_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) as string,
  secretKey: process.env.CLERK_SECRET_KEY as string,
});

server.register(rawBody, {
  global: false,
  runFirst: true,
});

// Mount Inngest
server.route({
  method: ['GET', 'POST', 'PUT'],
  url: '/api/inngest',
  handler: serve({
    client: inngest,
    functions: [
      syncUserCreated,
      syncOrganizationCreated,
      syncOrganizationMembershipCreated,
      syncOrganizationDeleted,
      syncOrganizationMembershipDeleted,
    ],
  }),
});

// Mount Webhooks
server.register(clerkWebhooks, { prefix: '/api/webhooks' });
server.register(stripeWebhooks, { prefix: '/api/webhooks' });

// Correlation ID middleware
server.addHook('onRequest', (request, reply, done) => {
  request.id = (request.headers['x-correlation-id'] as string) || randomUUID();
  done();
});

server.register(fastifyTRPCPlugin, {
  prefix: '/trpc',
  trpcOptions: {
    router: appRouter,
    async createContext({ req }: { req: unknown }): Promise<Context> {
      const request = req as import('fastify').FastifyRequest;

      // Playwright E2E bypass
      const isPlaywright =
        request.headers['x-playwright-test'] === 'true' || process.env.PLAYWRIGHT_TEST === 'true';

      if (isPlaywright) {
        return {
          userId: (request.headers['x-playwright-user-id'] as string) || 'user_playwright_default',
          tenantId:
            (request.headers['x-playwright-tenant-id'] as string) || 'tenant_playwright_default',
          db,
        };
      }

      const auth = getAuth(request);
      return {
        userId: auth?.userId || null,
        tenantId: auth?.orgId || null,
        db,
      };
    },
    onError({ error, path }: { error: unknown; path: string | undefined }) {
      if (error instanceof Error && error.message === 'PROVISIONING_PENDING') {
        return;
      }
      logger.error(`Error in tRPC handler on path '${path}':`, error);
    },
  },
});

server.get('/health', async () => {
  return { status: 'ok' };
});

const start = async () => {
  try {
    await server.listen({ port: 3001, host: '0.0.0.0' });
    logger.info('API server running on http://localhost:3001');
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();

export type { AppRouter } from './router';
