import fastify from 'fastify';
import rawBody from 'fastify-raw-body';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './router';
import { getAuthFromHeaders, Context, logger } from '@matters/core';
import { db } from '@matters/db';
import { randomUUID } from 'crypto';

const server = fastify({
  logger: true,
});

server.register(rawBody, {
  global: false,
  runFirst: true,
});

// Correlation ID middleware
server.addHook('onRequest', (request, reply, done) => {
  request.id = (request.headers['x-correlation-id'] as string) || randomUUID();
  done();
});

server.register(fastifyTRPCPlugin, {
  prefix: '/trpc',
  trpcOptions: {
    router: appRouter,
    createContext({ req }: { req: unknown }): Context {
      const request = req as import('fastify').FastifyRequest;
      const auth = getAuthFromHeaders(
        request.headers as Record<string, string | string[] | undefined>
      );
      return {
        userId: auth.userId,
        tenantId: auth.tenantId,
        db,
      };
    },
    onError({ error, path }: { error: unknown; path: string | undefined }) {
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
