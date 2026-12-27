import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Track webhook references processed in memory (replace with Firestore transaction in Cloud Functions v2 production)
const processedWebhookRefs = new Set<string>();

const initializePaymentSchema = z.object({
  restaurantId: z.string().min(2).max(64).regex(/^[a-zA-Z0-9_-]+$/),
  orderId: z.string().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  amountKobo: z.number().int().positive().max(100000000),
  currency: z.literal('NGN'),
  customerEmail: z.string().email().max(160),
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(7).max(32),
  redirectUrl: z.string().url().max(400).optional(),
});

const verifyDomainSchema = z.object({
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .min(4)
    .max(180)
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/),
  verificationToken: z.string().min(8).max(120),
});

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'CoreStack Restaurant API',
      flutterwaveConfigured: Boolean(process.env.FLUTTERWAVE_SECRET_KEY && process.env.FLUTTERWAVE_WEBHOOK_HASH),
      emailProviderConfigured: Boolean(process.env.RESEND_API_KEY),
    });
  });

  // Safe Flutterwave payment initialization boundary (never exposes secret keys to client)
  app.post('/api/payments/flutterwave/initialize', async (req, res) => {
    const parsed = initializePaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment payload', issues: parsed.error.issues });
      return;
    }

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    const { restaurantId, orderId, amountKobo, currency, customerEmail, customerName, customerPhone, redirectUrl } = parsed.data;
    const txRef = `CS-${restaurantId}-${orderId}-${Date.now()}`;

    if (!secretKey) {
      res.status(503).json({
        configured: false,
        txRef,
        message:
          'Flutterwave secret key is not configured on the server. Set FLUTTERWAVE_SECRET_KEY and FLUTTERWAVE_WEBHOOK_HASH in environment secrets to enable live online payments.',
      });
      return;
    }

    try {
      const response = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: txRef,
          amount: (amountKobo / 100).toFixed(2),
          currency,
          redirect_url: redirectUrl || process.env.APP_URL || '',
          customer: {
            email: customerEmail,
            name: customerName,
            phonenumber: customerPhone,
          },
          meta: { restaurantId, orderId, expectedAmountKobo: amountKobo },
          customizations: {
            title: 'CoreStack Restaurant Order',
            description: `Order payment for ${restaurantId}`,
          },
        }),
      });

      const data = (await response.json()) as { status?: string; message?: string; data?: { link?: string } };
      if (!response.ok || data.status !== 'success' || !data.data?.link) {
        res.status(502).json({ error: data.message || 'Unable to initialize Flutterwave transaction.' });
        return;
      }

      res.json({
        configured: true,
        txRef,
        paymentLink: data.data.link,
      });
    } catch {
      res.status(502).json({ error: 'Network error while initializing payment provider.' });
    }
  });

  // Authoritative Flutterwave webhook handler with signature verification & idempotency
  app.post('/api/webhooks/flutterwave', async (req, res) => {
    const expectedHash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
    if (!expectedHash) {
      res.status(503).json({ error: 'Webhook secret not configured.' });
      return;
    }

    const signature = req.header('verif-hash') || '';
    if (!signature || !timingSafeEquals(signature, expectedHash)) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const payload = req.body as {
      event?: string;
      data?: {
        id?: number;
        tx_ref?: string;
        status?: string;
        amount?: number;
        currency?: string;
      };
    };

    const txId = payload.data?.id;
    const txRef = payload.data?.tx_ref;
    if (!txId || !txRef) {
      res.status(400).json({ error: 'Missing transaction identifiers.' });
      return;
    }

    if (processedWebhookRefs.has(txRef)) {
      res.status(200).json({ status: 'already_processed', txRef });
      return;
    }

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) {
      res.status(503).json({ error: 'Flutterwave secret key missing for verification.' });
      return;
    }

    try {
      const verifyResp = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(txId))}/verify`, {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const verifyData = (await verifyResp.json()) as {
        status?: string;
        data?: { status?: string; tx_ref?: string; amount?: number; currency?: string };
      };

      if (
        verifyResp.ok &&
        verifyData.status === 'success' &&
        verifyData.data?.status === 'successful' &&
        verifyData.data?.tx_ref === txRef &&
        verifyData.data?.currency === 'NGN'
      ) {
        processedWebhookRefs.add(txRef);
        res.status(200).json({ status: 'verified', txRef });
        return;
      }

      res.status(200).json({ status: 'unverified_or_failed', txRef });
    } catch {
      res.status(502).json({ error: 'Failed to independently verify transaction.' });
    }
  });

  // Real DNS TXT ownership verification (never pretends an unverified domain is active)
  app.post('/api/domains/verify', async (req, res) => {
    const parsed = verifyDomainSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid domain or token', issues: parsed.error.issues });
      return;
    }

    const { hostname, verificationToken } = parsed.data;
    const txtHost = `_corestack.${hostname}`;
    try {
      const records = await dns.resolveTxt(txtHost);
      const flat = records.map((chunks) => chunks.join(''));
      const matched = flat.some((val) => val.trim() === verificationToken.trim());
      res.json({
        hostname,
        txtHost,
        verified: matched,
        status: matched ? 'verified' : 'pending_verification',
        message: matched
          ? 'DNS TXT ownership record verified. Complete hosting SSL configuration to activate routing.'
          : `TXT record found on ${txtHost}, but it does not match the expected verification token.`,
      });
    } catch {
      res.json({
        hostname,
        txtHost,
        verified: false,
        status: 'pending_verification',
        message: `No TXT record detected yet at ${txtHost}. Add the DNS record and allow propagation before verifying again.`,
      });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CoreStack Restaurant server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
