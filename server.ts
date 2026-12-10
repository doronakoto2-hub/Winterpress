import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PAYSTACK_BASE = 'https://api.paystack.co';

type GhanaMomoNetwork = 'mtn-momo' | 't-cash';

type DisbursementStatus =
  | 'pending_collection'
  | 'transferring'
  | 'disbursed'
  | 'queued'
  | 'otp_required'
  | 'failed';

interface TransferIntent {
  chargeReference: string;
  amountPesewas: number;
  senderNetwork: GhanaMomoNetwork;
  recipientNetwork: GhanaMomoNetwork;
  recipientPhone: string;
  recipientName: string;
  giftNote: string;
  collectionStatus: 'pending' | 'success' | 'failed';
  disbursementStatus: DisbursementStatus;
  recipientCode?: string;
  transferCode?: string;
  payoutReference?: string;
  payoutMessage?: string;
  paidAt?: string | null;
}

const transferIntents = new Map<string, TransferIntent>();

function getPaystackSecret(): string {
  const key = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!key || key === 'MY_PAYSTACK_SECRET_KEY') return '';
  return key;
}

/**
 * Normalizes Ghana mobile numbers to local 10-digit format (e.g. 0241234567)
 * required by Paystack's Ghana mobile_money charge and transferrecipient endpoints.
 */
function normalizeGhanaPhone(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, '');
  let local = '';
  if (digits.startsWith('+233')) {
    local = `0${digits.slice(4)}`;
  } else if (digits.startsWith('233') && digits.length === 12) {
    local = `0${digits.slice(3)}`;
  } else if (digits.startsWith('0') && digits.length === 10) {
    local = digits;
  } else {
    return null;
  }

  // Valid Ghanaian mobile prefixes: 020, 023, 024, 025, 026, 027, 028, 050, 053, 054, 055, 056, 057, 059
  if (!/^0(2[0345678]|5[0345679])\d{7}$/.test(local)) {
    return null;
  }
  return local;
}

function maskPhone(localPhone: string): string {
  if (localPhone.length !== 10) return localPhone;
  return `${localPhone.slice(0, 3)}***${localPhone.slice(6)}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function mapNetworkToChargeProvider(network: GhanaMomoNetwork): 'mtn' | 'vod' {
  return network === 'mtn-momo' ? 'mtn' : 'vod';
}

function mapNetworkToBankCode(network: GhanaMomoNetwork): 'MTN' | 'VOD' {
  return network === 'mtn-momo' ? 'MTN' : 'VOD';
}

function isValidReference(ref: string): boolean {
  return /^[a-zA-Z0-9_-]{4,80}$/.test(ref);
}

function parseNetwork(raw: unknown): GhanaMomoNetwork | null {
  if (raw === 'mtn-momo' || raw === 't-cash') return raw;
  return null;
}

/**
 * Creates a Paystack mobile_money transfer recipient and initiates an official
 * GHS payout straight to the recipient's MTN MoMo or Telecel Cash wallet.
 */
async function disburseToRecipientWallet(
  secret: string,
  intent: TransferIntent
): Promise<void> {
  const bankCode = mapNetworkToBankCode(intent.recipientNetwork);
  const safePayoutRef = `wp-payout-${intent.chargeReference}`
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 50);

  try {
    // 1. Register / resolve Transfer Recipient on Paystack Ghana
    const recRes = await fetch(`${PAYSTACK_BASE}/transferrecipient`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'mobile_money',
        name: intent.recipientName || 'Winterpress Recipient',
        account_number: intent.recipientPhone,
        bank_code: bankCode,
        currency: 'GHS',
      }),
    });

    const recData = (await recRes.json()) as {
      status?: boolean;
      message?: string;
      data?: { recipient_code?: string };
    };

    if (!recRes.ok || !recData.status || !recData.data?.recipient_code) {
      intent.disbursementStatus = 'failed';
      intent.payoutMessage =
        recData.message || 'Could not register recipient mobile money wallet.';
      return;
    }

    intent.recipientCode = recData.data.recipient_code;

    // 2. Initiate Official Payout Transfer from Paystack GHS Balance to Recipient Wallet
    const txRes = await fetch(`${PAYSTACK_BASE}/transfer`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source: 'balance',
        amount: intent.amountPesewas,
        recipient: intent.recipientCode,
        reference: safePayoutRef,
        reason: intent.giftNote
          ? `Winterpress Gift: ${intent.giftNote.slice(0, 60)}`
          : 'Winterpress Holiday Gift',
      }),
    });

    const txData = (await txRes.json()) as {
      status?: boolean;
      message?: string;
      data?: {
        transfer_code?: string;
        reference?: string;
        status?: string;
      };
    };

    if (!txRes.ok || !txData.status) {
      intent.disbursementStatus = 'failed';
      intent.payoutMessage =
        txData.message || 'Wallet payout transfer could not be initiated.';
      return;
    }

    intent.transferCode = txData.data?.transfer_code || '';
    intent.payoutReference = txData.data?.reference || safePayoutRef;

    const status = (txData.data?.status || '').toLowerCase();
    if (status === 'success') {
      intent.disbursementStatus = 'disbursed';
      intent.payoutMessage = `Deposited GH₵${(intent.amountPesewas / 100).toFixed(2)} into ${maskPhone(intent.recipientPhone)}'s wallet.`;
    } else if (status === 'otp') {
      intent.disbursementStatus = 'otp_required';
      intent.payoutMessage =
        'Paystack Transfer OTP is enabled on this merchant account. Enter the Transfer OTP to release funds to the recipient wallet.';
    } else {
      intent.disbursementStatus = 'queued';
      intent.payoutMessage = `Wallet payout queued (${status || 'pending'}) to ${maskPhone(intent.recipientPhone)}.`;
    }
  } catch {
    intent.disbursementStatus = 'failed';
    intent.payoutMessage =
      'Network error while transferring funds to recipient wallet.';
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/momo/status', (_req: Request, res: Response) => {
    const secret = getPaystackSecret();
    res.json({
      configured: Boolean(secret),
      currency: 'GHS',
      providers: ['mtn-momo', 't-cash'],
      supportsWalletPayout: Boolean(secret),
    });
  });

  // Resolve official registered account name for a recipient MoMo / T-Cash number
  app.post('/api/momo/resolve-recipient', async (req: Request, res: Response) => {
    const secret = getPaystackSecret();
    if (!secret) {
      res.status(503).json({
        configured: false,
        error:
          'Add PAYSTACK_SECRET_KEY in Settings -> Secrets to verify Ghanaian MoMo / T-Cash wallet names and process official payouts.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const network = parseNetwork(body.network);
    if (!network) {
      res.status(400).json({ error: 'Select MTN MoMo or Telecel Cash (T-Cash).' });
      return;
    }

    const phone = normalizeGhanaPhone(String(body.phone || ''));
    if (!phone) {
      res.status(400).json({
        error: 'Enter a valid 10-digit Ghana mobile number (e.g. 0241234567).',
      });
      return;
    }

    const bankCode = mapNetworkToBankCode(network);

    try {
      const upstream = await fetch(
        `${PAYSTACK_BASE}/bank/resolve?account_number=${encodeURIComponent(phone)}&bank_code=${encodeURIComponent(bankCode)}`,
        {
          headers: {
            Authorization: `Bearer ${secret}`,
          },
        }
      );

      const data = (await upstream.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          account_number?: string;
          account_name?: string;
        };
      };

      if (!upstream.ok || !data.status || !data.data?.account_name) {
        res.status(400).json({
          error:
            data.message ||
            'Could not verify this MoMo / T-Cash wallet number. Check the number and network.',
        });
        return;
      }

      res.json({
        ok: true,
        accountName: data.data.account_name,
        phone,
        network,
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach Paystack wallet verification right now.',
      });
    }
  });

  // Step 1 of official transfer: Charge sender's MoMo/T-Cash and lock recipient payout intent
  app.post('/api/momo/charge', async (req: Request, res: Response) => {
    const secret = getPaystackSecret();
    if (!secret) {
      res.status(503).json({
        configured: false,
        error:
          'PAYSTACK_SECRET_KEY is not configured. Add your Paystack Ghana secret key in Settings -> Secrets to send real Ghanaian Cedis to a recipient MoMo / T-Cash wallet.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const senderNetwork = parseNetwork(body.senderNetwork || body.network);
    const recipientNetwork = parseNetwork(body.recipientNetwork || body.network);

    if (!senderNetwork || !recipientNetwork) {
      res.status(400).json({ error: 'Select valid MTN MoMo or Telecel Cash networks.' });
      return;
    }

    const rawAmount = Number(body.amountGhs);
    if (!Number.isFinite(rawAmount) || rawAmount < 1 || rawAmount > 20000) {
      res.status(400).json({ error: 'Amount must be between GH₵1 and GH₵20,000.' });
      return;
    }
    const amountPesewas = Math.round(rawAmount * 100);

    const senderPhone = normalizeGhanaPhone(String(body.senderPhone || ''));
    if (!senderPhone) {
      res.status(400).json({
        error: 'Enter your valid 10-digit Ghanaian mobile number to approve payment.',
      });
      return;
    }

    const recipientPhone = normalizeGhanaPhone(String(body.recipientPhone || ''));
    if (!recipientPhone) {
      res.status(400).json({
        error:
          "Enter the recipient's valid 10-digit Ghanaian MoMo or T-Cash number to receive the money.",
      });
      return;
    }

    const senderEmail = String(body.senderEmail || '').trim();
    if (!isValidEmail(senderEmail)) {
      res.status(400).json({ error: 'Enter a valid email address for the payment receipt.' });
      return;
    }

    const recipientName = String(body.recipientName || 'Holiday Recipient')
      .trim()
      .slice(0, 80);
    const giftNote = String(body.giftNote || '').trim().slice(0, 120);
    const provider = mapNetworkToChargeProvider(senderNetwork);

    try {
      const upstream = await fetch(`${PAYSTACK_BASE}/charge`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: senderEmail,
          amount: amountPesewas,
          currency: 'GHS',
          mobile_money: {
            phone: senderPhone,
            provider,
          },
          metadata: {
            card_app: 'Winterpress',
            recipient_name: recipientName,
            recipient_phone: recipientPhone,
            recipient_network: recipientNetwork,
            gift_note: giftNote,
          },
        }),
      });

      const data = (await upstream.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          reference?: string;
          status?: string;
          display_text?: string;
        };
      };

      if (!upstream.ok || !data.status || !data.data?.reference) {
        res.status(upstream.status >= 400 ? upstream.status : 400).json({
          error: data.message || 'Unable to initiate Mobile Money charge.',
        });
        return;
      }

      const reference = data.data.reference;
      transferIntents.set(reference, {
        chargeReference: reference,
        amountPesewas,
        senderNetwork,
        recipientNetwork,
        recipientPhone,
        recipientName,
        giftNote,
        collectionStatus: 'pending',
        disbursementStatus: 'pending_collection',
      });

      res.json({
        ok: true,
        reference,
        status: data.data.status || 'pending',
        displayText:
          data.data.display_text ||
          'Check your phone to approve the Mobile Money debit prompt.',
      });
    } catch {
      res.status(502).json({
        error: 'Could not reach the Ghana Mobile Money gateway. Please try again.',
      });
    }
  });

  // Submit OTP / Voucher code if required by Telecel Cash or MTN MoMo during collection
  app.post('/api/momo/submit-otp', async (req: Request, res: Response) => {
    const secret = getPaystackSecret();
    if (!secret) {
      res.status(503).json({ error: 'PAYSTACK_SECRET_KEY is not configured.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const otp = String(body.otp || '').trim();
    const reference = String(body.reference || '').trim();

    if (!/^[a-zA-Z0-9]{4,12}$/.test(otp)) {
      res.status(400).json({ error: 'Enter a valid OTP or voucher code.' });
      return;
    }
    if (!isValidReference(reference)) {
      res.status(400).json({ error: 'Invalid transaction reference.' });
      return;
    }

    try {
      const upstream = await fetch(`${PAYSTACK_BASE}/charge/submit_otp`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ otp, reference }),
      });

      const data = (await upstream.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          reference?: string;
          status?: string;
          display_text?: string;
        };
      };

      if (!upstream.ok || !data.status) {
        res.status(400).json({ error: data.message || 'OTP verification failed.' });
        return;
      }

      res.json({
        ok: true,
        reference: data.data?.reference || reference,
        status: data.data?.status || 'pending',
        displayText: data.data?.display_text || 'OTP accepted. Verifying payment...',
      });
    } catch {
      res.status(502).json({ error: 'Failed to submit OTP to payment gateway.' });
    }
  });

  // Step 2 & 3: Verify collection AND automatically disburse funds into recipient's MoMo / T-Cash wallet
  app.get('/api/momo/verify/:reference', async (req: Request, res: Response) => {
    const secret = getPaystackSecret();
    if (!secret) {
      res.status(503).json({ error: 'PAYSTACK_SECRET_KEY is not configured.' });
      return;
    }

    const reference = String(req.params.reference || '').trim();
    if (!isValidReference(reference)) {
      res.status(400).json({ error: 'Invalid transaction reference.' });
      return;
    }

    try {
      const upstream = await fetch(
        `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${secret}`,
          },
        }
      );

      const data = (await upstream.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          status?: string;
          amount?: number;
          currency?: string;
          reference?: string;
          paid_at?: string;
          metadata?: {
            recipient_name?: string;
            recipient_phone?: string;
            recipient_network?: string;
            gift_note?: string;
          };
        };
      };

      if (!upstream.ok || !data.status) {
        res.status(400).json({ error: data.message || 'Could not verify transaction.' });
        return;
      }

      const txStatus = (data.data?.status || 'pending').toLowerCase();
      const amountPesewas = typeof data.data?.amount === 'number' ? data.data.amount : 0;
      const currency = data.data?.currency || 'GHS';

      let intent = transferIntents.get(reference);
      if (!intent && data.data?.metadata?.recipient_phone) {
        const metaPhone = normalizeGhanaPhone(String(data.data.metadata.recipient_phone));
        const metaNet = parseNetwork(data.data.metadata.recipient_network) || 'mtn-momo';
        if (metaPhone && amountPesewas > 0) {
          intent = {
            chargeReference: reference,
            amountPesewas,
            senderNetwork: metaNet,
            recipientNetwork: metaNet,
            recipientPhone: metaPhone,
            recipientName: String(data.data.metadata.recipient_name || 'Holiday Recipient').slice(0, 80),
            giftNote: String(data.data.metadata.gift_note || '').slice(0, 120),
            collectionStatus: txStatus === 'success' ? 'success' : 'pending',
            disbursementStatus: 'pending_collection',
          };
          transferIntents.set(reference, intent);
        }
      }

      if (txStatus !== 'success') {
        res.json({
          verified: false,
          status: txStatus,
          disbursementStatus: intent?.disbursementStatus || 'pending_collection',
          amountGhs: amountPesewas / 100,
          currency,
          reference,
        });
        return;
      }

      if (!intent) {
        res.status(404).json({
          error: 'Transaction verified, but recipient wallet payout details were not found.',
        });
        return;
      }

      if (currency !== 'GHS' || amountPesewas < intent.amountPesewas) {
        res.status(400).json({
          error: 'Charged currency or amount does not match the gift payout intent.',
        });
        return;
      }

      intent.collectionStatus = 'success';
      intent.paidAt = data.data?.paid_at || null;

      // Atomic idempotency guard: only disburse once per verified charge
      if (intent.disbursementStatus === 'pending_collection') {
        intent.disbursementStatus = 'transferring';
        await disburseToRecipientWallet(secret, intent);
      } else if (
        intent.disbursementStatus === 'queued' &&
        intent.payoutReference
      ) {
        // Refresh queued Paystack transfer status if user clicks Verify again
        try {
          const checkRes = await fetch(
            `${PAYSTACK_BASE}/transfer/verify/${encodeURIComponent(intent.payoutReference)}`,
            { headers: { Authorization: `Bearer ${secret}` } }
          );
          const checkData = (await checkRes.json()) as {
            status?: boolean;
            data?: { status?: string };
          };
          const tfStatus = (checkData.data?.status || '').toLowerCase();
          if (tfStatus === 'success') {
            intent.disbursementStatus = 'disbursed';
            intent.payoutMessage = `Deposited GH₵${(intent.amountPesewas / 100).toFixed(2)} into ${maskPhone(intent.recipientPhone)}'s wallet.`;
          } else if (tfStatus === 'failed' || tfStatus === 'reversed') {
            intent.disbursementStatus = 'failed';
            intent.payoutMessage = `Transfer ${tfStatus}. Please check your Paystack dashboard.`;
          }
        } catch {
          // Keep current queued status if refresh fails transiently
        }
      }

      res.json({
        verified: true,
        status: 'success',
        disbursementStatus: intent.disbursementStatus,
        amountGhs: intent.amountPesewas / 100,
        currency: 'GHS',
        reference: intent.chargeReference,
        payoutReference: intent.payoutReference || null,
        transferCode: intent.transferCode || null,
        recipientPhoneMasked: maskPhone(intent.recipientPhone),
        recipientName: intent.recipientName,
        recipientNetwork: intent.recipientNetwork,
        payoutMessage: intent.payoutMessage || null,
        paidAt: intent.paidAt,
      });
    } catch {
      res.status(502).json({ error: 'Unable to verify transaction right now.' });
    }
  });

  // Finalize Paystack Transfer OTP if merchant account requires Transfer OTP
  app.post('/api/momo/finalize-transfer', async (req: Request, res: Response) => {
    const secret = getPaystackSecret();
    if (!secret) {
      res.status(503).json({ error: 'PAYSTACK_SECRET_KEY is not configured.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const chargeReference = String(body.chargeReference || '').trim();
    const otp = String(body.otp || '').trim();

    if (!isValidReference(chargeReference)) {
      res.status(400).json({ error: 'Invalid charge reference.' });
      return;
    }
    if (!/^[a-zA-Z0-9]{4,12}$/.test(otp)) {
      res.status(400).json({ error: 'Enter a valid transfer OTP code.' });
      return;
    }

    const intent = transferIntents.get(chargeReference);
    if (!intent || !intent.transferCode) {
      res.status(404).json({ error: 'Pending transfer code not found.' });
      return;
    }

    try {
      const upstream = await fetch(`${PAYSTACK_BASE}/transfer/finalize_transfer`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transfer_code: intent.transferCode,
          otp,
        }),
      });

      const data = (await upstream.json()) as {
        status?: boolean;
        message?: string;
        data?: { status?: string };
      };

      if (!upstream.ok || !data.status) {
        res.status(400).json({ error: data.message || 'Transfer OTP failed.' });
        return;
      }

      const tfStatus = (data.data?.status || '').toLowerCase();
      intent.disbursementStatus = tfStatus === 'success' ? 'disbursed' : 'queued';
      intent.payoutMessage =
        tfStatus === 'success'
          ? `Deposited GH₵${(intent.amountPesewas / 100).toFixed(2)} into ${maskPhone(intent.recipientPhone)}'s wallet.`
          : `Wallet payout queued (${tfStatus || 'pending'}) to ${maskPhone(intent.recipientPhone)}.`;

      res.json({
        ok: true,
        disbursementStatus: intent.disbursementStatus,
        payoutMessage: intent.payoutMessage,
      });
    } catch {
      res.status(502).json({ error: 'Failed to finalize wallet transfer.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Winterpress server listening on http://localhost:${PORT}`);
  });
}

void startServer();
