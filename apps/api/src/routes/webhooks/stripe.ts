/**
 * @fileoverview Stripe Webhook Receiver.
 * Verifies incoming Stripe signatures and delegates processing to Inngest.
 */
import { FastifyPluginAsync } from 'fastify';
import Stripe from 'stripe';
import { inngest } from '../../inngest/client';
import { t } from '@matters/i18n';

const stripeWebhooks: FastifyPluginAsync = async (fastify) => {
  fastify.post('/stripe', { config: { rawBody: true } }, async (request, reply) => {
    fastify.log.info('🔔 Incoming webhook detected at /api/webhooks/stripe');

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder';
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder';

    const sig = request.headers['stripe-signature'] as string;

    if (!sig) {
      return reply.code(400).send({ error: t('server.stripe.missingSignature') });
    }

    let event: Stripe.Event;

    try {
      const stripe = new Stripe(stripeSecretKey, {
        apiVersion: '2024-04-10' as any,
      });
      const payload = request.rawBody || JSON.stringify(request.body);
      event = stripe.webhooks.constructEvent(payload, sig, webhookSecret);
    } catch (err: any) {
      fastify.log.error(err, '❌ Invalid Stripe webhook signature');
      return reply.code(400).send({ error: t('server.stripe.invalidSignature') });
    }

    await inngest.send({ name: `stripe/${event.type}`, data: event.data.object });
    fastify.log.info(t('server.stripe.verifiedAndDispatched', { type: event.type }));

    return reply.code(200).send({ success: true });
  });
};

export default stripeWebhooks;
export { stripeWebhooks };
