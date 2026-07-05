/**
 * @fileoverview Clerk Webhook Receiver.
 * Verifies incoming Svix signatures and delegates processing to Inngest.
 */
import { FastifyPluginAsync } from 'fastify';
import { Webhook } from 'svix';
import { inngest } from '../../inngest/client';
import { t } from '@matters/i18n';

const clerkWebhooks: FastifyPluginAsync = async (fastify) => {
  fastify.post('/clerk', { config: { rawBody: true } }, async (request, reply) => {
    fastify.log.info('🔔 Incoming webhook detected at /api/webhooks/clerk');

    const webhookSecret =
      process.env.CLERK_WEBHOOK_SECRET || 'whsec_ZmFrZV9zZWNyZXRfZmFrZV9zZWNyZXRfZmFrZV9zZWM=';

    if (!webhookSecret) {
      fastify.log.error(t('server.clerk.missingWebhookSecret'));
      return reply.code(500).send({ error: t('server.configError') });
    }

    const svixId = request.headers['svix-id'] as string;
    const svixTimestamp = request.headers['svix-timestamp'] as string;
    const svixSignature = request.headers['svix-signature'] as string;

    if (!svixId || !svixTimestamp || !svixSignature) {
      return reply.code(400).send({ error: t('server.clerk.missingSvixHeaders') });
    }

    let evt: { type: string; data: any };

    try {
      const wh = new Webhook(webhookSecret);
      const payload = request.rawBody || JSON.stringify(request.body);
      evt = wh.verify(payload, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      }) as { type: string; data: any };
    } catch (err) {
      fastify.log.error(err, t('server.clerk.invalidSignatureLog'));
      return reply.code(400).send({ error: t('server.clerk.invalidSignature') });
    }

    await inngest.send({ name: `clerk/${evt.type}`, data: evt.data });
    fastify.log.info(t('server.clerk.verifiedAndDispatched', { type: evt.type }));

    return reply.code(200).send({ success: true });
  });
};

export default clerkWebhooks;
export { clerkWebhooks };
