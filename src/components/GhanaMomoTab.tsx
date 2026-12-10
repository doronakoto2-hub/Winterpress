import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  CardConfig,
  GhanaMomoNetwork,
  GiftConfig,
} from '../types/card';
import { clampGiftAmount, formatGiftAmount } from '../utils/shareCodec';

interface GhanaMomoTabProps {
  config: CardConfig;
  onUpdateGift: (patch: Partial<GiftConfig>) => void;
  compact?: boolean;
}

const GHS_PRESETS = [50, 100, 200, 500, 1000];

const GHS_NOTE_PRESETS = [
  'Afehyia pa! Wishing you joy and abundance this Christmas',
  'For your holiday celebrations & family feast',
  'Warm Christmas wishes & a little holiday treat',
];

export function GhanaMomoTab({
  config,
  onUpdateGift,
  compact = false,
}: GhanaMomoTabProps) {
  const gift = config.gift;
  const initialRecipientNet: GhanaMomoNetwork =
    gift.method === 't-cash' ? 't-cash' : 'mtn-momo';

  const [recipientNetwork, setRecipientNetwork] =
    useState<GhanaMomoNetwork>(initialRecipientNet);
  const [senderNetwork, setSenderNetwork] =
    useState<GhanaMomoNetwork>(initialRecipientNet);
  const [gatewayConfigured, setGatewayConfigured] = useState<boolean | null>(null);

  const [recipientPhone, setRecipientPhone] = useState(gift.momoNumber || '');
  const [recipientAccountName, setRecipientAccountName] = useState(
    gift.momoRecipientName || ''
  );
  const [resolvingWallet, setResolvingWallet] = useState(false);
  const [walletResolved, setWalletResolved] = useState(
    Boolean(gift.momoRecipientName)
  );

  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [txReference, setTxReference] = useState(gift.momoReference || '');
  const [collectionOtp, setCollectionOtp] = useState('');
  const [transferOtp, setTransferOtp] = useState('');

  const [stage, setStage] = useState<
    | 'idle'
    | 'charging'
    | 'needs-collection-otp'
    | 'awaiting-approval'
    | 'verifying'
    | 'needs-transfer-otp'
    | 'settled'
  >(gift.momoVerified ? 'settled' : 'idle');

  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetch('/api/momo/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active) {
          setGatewayConfigured(Boolean(data?.configured));
        }
      })
      .catch(() => {
        if (active) setGatewayConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentGhsAmount =
    gift.currency === 'GHS' ? clampGiftAmount(gift.amount, 'GHS') : 100;

  const updateGhsAmount = (nextAmount: number) => {
    onUpdateGift({
      currency: 'GHS',
      method: recipientNetwork,
      deliveryMode: 'confirmation',
      amount: clampGiftAmount(nextAmount, 'GHS'),
    });
  };

  const handleSelectRecipientNetwork = (net: GhanaMomoNetwork) => {
    setRecipientNetwork(net);
    setWalletResolved(false);
    setRecipientAccountName('');
    onUpdateGift({
      currency: 'GHS',
      method: net,
      deliveryMode: 'confirmation',
      amount: currentGhsAmount,
    });
  };

  const handleResolveWallet = async () => {
    setErrorMessage('');
    setStatusMessage('');
    setResolvingWallet(true);
    setWalletResolved(false);

    try {
      const res = await fetch('/api/momo/resolve-recipient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          network: recipientNetwork,
          phone: recipientPhone,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        accountName?: string;
        phone?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.accountName) {
        setErrorMessage(data.error || 'Could not look up wallet holder name.');
        return;
      }

      setRecipientPhone(data.phone || recipientPhone);
      setRecipientAccountName(data.accountName);
      setWalletResolved(true);
      setStatusMessage(
        `Verified wallet holder: ${data.accountName} (${recipientNetwork === 'mtn-momo' ? 'MTN MoMo' : 'Telecel Cash'})`
      );
    } catch {
      setErrorMessage('Network error while verifying recipient wallet.');
    } finally {
      setResolvingWallet(false);
    }
  };

  const handleSendToWallet = async () => {
    setErrorMessage('');
    setStatusMessage('');
    setStage('charging');

    try {
      const res = await fetch('/api/momo/charge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderNetwork,
          recipientNetwork,
          amountGhs: currentGhsAmount,
          senderPhone,
          senderEmail,
          recipientPhone,
          recipientName:
            recipientAccountName ||
            config.recipient.replace(/^dear\s+/i, '').replace(/[,!]+$/, '').trim() ||
            'Holiday Recipient',
          giftNote: gift.note,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        reference?: string;
        status?: string;
        displayText?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.reference) {
        setStage('idle');
        setErrorMessage(data.error || 'Could not initiate Mobile Money payment.');
        return;
      }

      setTxReference(data.reference);
      setStatusMessage(
        data.displayText ||
          'Approve the prompt on your phone, then click Verify & Credit Wallet.'
      );

      if (data.status === 'send_otp') {
        setStage('needs-collection-otp');
      } else if (data.status === 'success') {
        await handleVerifyAndDisburse(data.reference);
      } else {
        setStage('awaiting-approval');
      }
    } catch {
      setStage('idle');
      setErrorMessage('Network error while contacting the payment server.');
    }
  };

  const handleSubmitCollectionOtp = async () => {
    if (!txReference) return;
    setErrorMessage('');
    setStage('charging');

    try {
      const res = await fetch('/api/momo/submit-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp: collectionOtp, reference: txReference }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: string;
        displayText?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStage('needs-collection-otp');
        setErrorMessage(data.error || 'OTP submission failed.');
        return;
      }

      setStatusMessage(data.displayText || 'OTP submitted. Verifying settlement...');
      if (data.status === 'success') {
        await handleVerifyAndDisburse(txReference);
      } else {
        setStage('awaiting-approval');
      }
    } catch {
      setStage('needs-collection-otp');
      setErrorMessage('Failed to submit OTP.');
    }
  };

  const handleVerifyAndDisburse = async (refToCheck = txReference) => {
    if (!refToCheck) return;
    setErrorMessage('');
    setStage('verifying');

    try {
      const res = await fetch(
        `/api/momo/verify/${encodeURIComponent(refToCheck.trim())}`
      );
      const data = (await res.json()) as {
        verified?: boolean;
        status?: string;
        disbursementStatus?: string;
        amountGhs?: number;
        reference?: string;
        payoutReference?: string | null;
        recipientPhoneMasked?: string;
        recipientName?: string;
        payoutMessage?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setStage('awaiting-approval');
        setErrorMessage(data.error || 'Could not verify transaction yet.');
        return;
      }

      if (!data.verified) {
        setStage('awaiting-approval');
        setStatusMessage(
          `Sender payment is currently "${data.status || 'pending'}". Approve the Mobile Money prompt on your phone, then click Verify & Credit Wallet.`
        );
        return;
      }

      const finalAmount =
        typeof data.amountGhs === 'number' && data.amountGhs > 0
          ? data.amountGhs
          : currentGhsAmount;

      if (data.disbursementStatus === 'otp_required') {
        setStage('needs-transfer-otp');
        setStatusMessage(
          data.payoutMessage ||
            'Payment received. Enter the Paystack Transfer OTP to release funds to the recipient wallet.'
        );
        return;
      }

      if (data.disbursementStatus === 'failed') {
        setStage('awaiting-approval');
        setErrorMessage(
          data.payoutMessage ||
            'Sender payment succeeded, but recipient wallet payout could not be completed.'
        );
        return;
      }

      const settledStatus =
        data.disbursementStatus === 'disbursed' ? 'disbursed' : 'queued';
      setStage('settled');
      setStatusMessage(
        data.payoutMessage ||
          `Official payout ${settledStatus} to ${data.recipientPhoneMasked || recipientPhone}.`
      );

      onUpdateGift({
        enabled: true,
        currency: 'GHS',
        method: recipientNetwork,
        deliveryMode: 'confirmation',
        amount: finalAmount,
        momoNumber: data.recipientPhoneMasked || recipientPhone.trim(),
        momoRecipientName:
          data.recipientName || recipientAccountName.trim() || undefined,
        momoReference: data.payoutReference || data.reference || refToCheck,
        momoVerified: true,
        momoDisbursementStatus: settledStatus,
        handleOrUrl: `${data.recipientName || recipientAccountName || 'Recipient Wallet'} · ${data.recipientPhoneMasked || recipientPhone.trim()} · Ref ${data.payoutReference || data.reference || refToCheck}`,
      });
    } catch {
      setStage('awaiting-approval');
      setErrorMessage('Unable to verify and disburse right now.');
    }
  };

  const handleFinalizeTransferOtp = async () => {
    if (!txReference) return;
    setErrorMessage('');
    setStage('verifying');

    try {
      const res = await fetch('/api/momo/finalize-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chargeReference: txReference,
          otp: transferOtp,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        disbursementStatus?: 'disbursed' | 'queued';
        payoutMessage?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStage('needs-transfer-otp');
        setErrorMessage(data.error || 'Transfer OTP could not be verified.');
        return;
      }

      const settledStatus =
        data.disbursementStatus === 'disbursed' ? 'disbursed' : 'queued';
      setStage('settled');
      setStatusMessage(
        data.payoutMessage || 'Funds released to recipient Mobile Money wallet.'
      );
      onUpdateGift({
        enabled: true,
        currency: 'GHS',
        method: recipientNetwork,
        deliveryMode: 'confirmation',
        amount: currentGhsAmount,
        momoNumber: recipientPhone.trim(),
        momoRecipientName: recipientAccountName.trim() || undefined,
        momoReference: txReference,
        momoVerified: true,
        momoDisbursementStatus: settledStatus,
        handleOrUrl: `${recipientAccountName || 'Recipient Wallet'} · ${recipientPhone.trim()} · Ref ${txReference}`,
      });
    } catch {
      setStage('needs-transfer-otp');
      setErrorMessage('Failed to finalize wallet transfer.');
    }
  };

  return (
    <div className="space-y-6">
      {gatewayConfigured === false && (
        <div className="p-3.5 rounded-md border border-[#D9C7A3] bg-[#FBF6EA] text-xs text-[#4B3D24] leading-relaxed">
          <p className="font-semibold text-[#1C1B19]">
            Live Paystack Ghana Setup Required
          </p>
          <p className="mt-1">
            To verify recipient wallet names, debit your MoMo/T-Cash phone, and settle real
            Ghanaian Cedis straight into the recipient&apos;s MoMo or T-Cash wallet, add your
            live Paystack Ghana{' '}
            <span className="font-mono-stamp font-semibold">PAYSTACK_SECRET_KEY</span> in
            AI Studio Secrets with Transfers enabled on your Paystack dashboard.
          </p>
        </div>
      )}

      {/* 01. Recipient Mobile Money Wallet */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-[#1C1B19]">
            01. Recipient&apos;s Wallet (Receives the Cedis)
          </h3>
          <span className="text-xs text-[#615D56]">Official GH₵ Payout</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectRecipientNetwork('mtn-momo')}
            className={`px-4 py-3 rounded-md border text-left transition-colors ${
              recipientNetwork === 'mtn-momo'
                ? 'border-[#143328] bg-white ring-1 ring-[#143328]'
                : 'border-[#DCD4C6] bg-white/70 hover:border-[#B9B0A0]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1C1B19]">
                MTN MoMo Wallet
              </span>
              <span className="text-[11px] font-mono-stamp text-[#615D56]">MTN</span>
            </div>
            <p className="mt-1 text-[11px] text-[#615D56]">024 · 054 · 055 · 059</p>
          </button>

          <button
            type="button"
            onClick={() => handleSelectRecipientNetwork('t-cash')}
            className={`px-4 py-3 rounded-md border text-left transition-colors ${
              recipientNetwork === 't-cash'
                ? 'border-[#143328] bg-white ring-1 ring-[#143328]'
                : 'border-[#DCD4C6] bg-white/70 hover:border-[#B9B0A0]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1C1B19]">
                Telecel Cash (T-Cash)
              </span>
              <span className="text-[11px] font-mono-stamp text-[#615D56]">VOD</span>
            </div>
            <p className="mt-1 text-[11px] text-[#615D56]">020 · 050</p>
          </button>
        </div>

        <div>
          <label
            htmlFor={compact ? 'studio-recip-wallet' : 'gift-recip-wallet'}
            className="block text-xs font-medium text-[#524E47] mb-1.5"
          >
            Recipient {recipientNetwork === 'mtn-momo' ? 'MTN MoMo' : 'T-Cash'} Number
          </label>
          <div className="flex items-stretch gap-2">
            <input
              id={compact ? 'studio-recip-wallet' : 'gift-recip-wallet'}
              type="tel"
              maxLength={16}
              value={recipientPhone}
              onChange={(e) => {
                setRecipientPhone(e.target.value);
                setWalletResolved(false);
              }}
              placeholder={
                recipientNetwork === 'mtn-momo' ? '0241234567' : '0201234567'
              }
              className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
            />
            <button
              type="button"
              disabled={resolvingWallet || !recipientPhone.trim()}
              onClick={handleResolveWallet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#143328]/40 text-[#143328] rounded-md hover:bg-[#143328] hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {resolvingWallet ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <UserCheck className="w-3.5 h-3.5" />
              )}
              Verify Wallet
            </button>
          </div>
          {walletResolved && recipientAccountName && (
            <p className="mt-1.5 text-xs font-medium text-[#143328]">
              Registered Wallet Name: {recipientAccountName}
            </p>
          )}
        </div>
      </section>

      {/* 02. Amount in Ghanaian Cedis */}
      <section className="pt-5 border-t border-[#E6E0D4] space-y-3">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-[#1C1B19]">
            02. Amount to Credit (GH₵)
          </h3>
          <span className="text-xs text-[#615D56] tabular-nums">
            GH₵1 – GH₵20,000
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {GHS_PRESETS.map((amt) => {
            const selected =
              gift.currency === 'GHS' && currentGhsAmount === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => updateGhsAmount(amt)}
                className={`py-2 px-1.5 text-xs font-semibold tabular-nums rounded-md border transition-colors whitespace-nowrap ${
                  selected
                    ? 'border-[#143328] bg-[#143328] text-white'
                    : 'border-[#DCD4C6] bg-white text-[#1C1B19] hover:border-[#143328]'
                }`}
              >
                ₵{amt}
              </button>
            );
          })}
        </div>

        <div>
          <label
            htmlFor={compact ? 'studio-ghs-amount' : 'gift-ghs-amount'}
            className="block text-xs font-medium text-[#524E47] mb-1.5"
          >
            Custom Amount (GH₵)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#615D56]">
              GH₵
            </span>
            <input
              id={compact ? 'studio-ghs-amount' : 'gift-ghs-amount'}
              type="number"
              min={1}
              max={20000}
              step="1"
              value={currentGhsAmount}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                updateGhsAmount(
                  Number.isNaN(parsed) ? 1 : clampGiftAmount(parsed, 'GHS')
                );
              }}
              className="w-full pl-12 pr-4 py-2 text-sm font-medium tabular-nums bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
            />
          </div>
        </div>
      </section>

      {/* 03. Sender Payment Authorization */}
      <section className="pt-5 border-t border-[#E6E0D4] space-y-3.5">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-[#1C1B19]">
            03. Your Payment Account (Sender)
          </h3>
          <span className="text-[11px] text-[#615D56]">
            {gatewayConfigured ? 'Paystack Live' : 'Requires secret key'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFEAE0] rounded-md border border-[#E2DBCD]">
          <button
            type="button"
            onClick={() => setSenderNetwork('mtn-momo')}
            className={`px-3 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              senderNetwork === 'mtn-momo'
                ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                : 'text-[#5C574F] hover:text-[#1C1B19]'
            }`}
          >
            Pay with MTN MoMo
          </button>
          <button
            type="button"
            onClick={() => setSenderNetwork('t-cash')}
            className={`px-3 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              senderNetwork === 't-cash'
                ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                : 'text-[#5C574F] hover:text-[#1C1B19]'
            }`}
          >
            Pay with T-Cash
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={compact ? 'studio-sender-momo' : 'gift-sender-momo'}
              className="block text-xs font-medium text-[#524E47] mb-1.5"
            >
              Your {senderNetwork === 'mtn-momo' ? 'MoMo' : 'T-Cash'} Number
            </label>
            <input
              id={compact ? 'studio-sender-momo' : 'gift-sender-momo'}
              type="tel"
              maxLength={16}
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              placeholder={senderNetwork === 'mtn-momo' ? '0241234567' : '0201234567'}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'studio-payer-email' : 'gift-payer-email'}
              className="block text-xs font-medium text-[#524E47] mb-1.5"
            >
              Receipt Email
            </label>
            <input
              id={compact ? 'studio-payer-email' : 'gift-payer-email'}
              type="email"
              maxLength={120}
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
            />
          </div>
        </div>

        {/* Gift Dedication Note */}
        <div className="space-y-2 pt-1">
          <label
            htmlFor={compact ? 'studio-ghs-note' : 'gift-ghs-note'}
            className="block text-xs font-medium text-[#524E47]"
          >
            Gift Dedication Note
          </label>
          <div className="flex flex-wrap gap-1.5">
            {GHS_NOTE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onUpdateGift({ note: preset })}
                className="px-2.5 py-1 text-[11px] font-medium bg-white border border-[#DCD4C6] rounded hover:border-[#143328] transition-colors text-[#1C1B19]"
              >
                {preset.split(' ').slice(0, 3).join(' ')}…
              </button>
            ))}
          </div>
          <input
            id={compact ? 'studio-ghs-note' : 'gift-ghs-note'}
            type="text"
            maxLength={160}
            value={gift.note}
            onChange={(e) => onUpdateGift({ note: e.target.value })}
            placeholder="Afehyia pa! Wishing you joy this Christmas"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
          />
        </div>
      </section>

      {/* OTP Prompts when required by carrier or Paystack Transfer OTP */}
      {stage === 'needs-collection-otp' && (
        <div className="p-3.5 rounded-md border border-[#143328]/30 bg-white space-y-2.5">
          <label
            htmlFor="momo-collection-otp"
            className="block text-xs font-semibold text-[#1C1B19]"
          >
            Enter SMS OTP or Telecel Cash Voucher Code
          </label>
          <div className="flex items-center gap-2">
            <input
              id="momo-collection-otp"
              type="text"
              maxLength={12}
              value={collectionOtp}
              onChange={(e) => setCollectionOtp(e.target.value)}
              placeholder="123456"
              className="flex-1 px-3 py-2 text-sm font-mono-stamp bg-[#FAF8F4] border border-[#DCD4C6] rounded-md focus:outline-none focus:border-[#143328]"
            />
            <button
              type="button"
              onClick={handleSubmitCollectionOtp}
              className="px-4 py-2 text-xs font-semibold bg-[#143328] text-white rounded-md hover:bg-[#1D4738] whitespace-nowrap"
            >
              Confirm Payment
            </button>
          </div>
        </div>
      )}

      {stage === 'needs-transfer-otp' && (
        <div className="p-3.5 rounded-md border border-[#8C1D24]/30 bg-white space-y-2.5">
          <label
            htmlFor="momo-transfer-otp"
            className="block text-xs font-semibold text-[#1C1B19]"
          >
            Enter Paystack Transfer OTP to Release Payout to Recipient Wallet
          </label>
          <div className="flex items-center gap-2">
            <input
              id="momo-transfer-otp"
              type="text"
              maxLength={12}
              value={transferOtp}
              onChange={(e) => setTransferOtp(e.target.value)}
              placeholder="Transfer OTP"
              className="flex-1 px-3 py-2 text-sm font-mono-stamp bg-[#FAF8F4] border border-[#DCD4C6] rounded-md focus:outline-none focus:border-[#143328]"
            />
            <button
              type="button"
              onClick={handleFinalizeTransferOtp}
              className="px-4 py-2 text-xs font-semibold bg-[#8C1D24] text-white rounded-md hover:bg-[#73161C] whitespace-nowrap"
            >
              Release Funds
            </button>
          </div>
        </div>
      )}

      {/* Feedback banners */}
      {errorMessage && (
        <div className="flex items-start gap-2 p-3 rounded-md border border-[#8C1D24]/40 bg-[#FDF3F3] text-xs text-[#8C1D24]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && (
        <div className="flex items-start gap-2 p-3 rounded-md border border-[#143328]/30 bg-[#F2F7F4] text-xs text-[#143328]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Primary Action Controls */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={stage === 'charging' || stage === 'verifying'}
            onClick={handleSendToWallet}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#8C1D24] text-white rounded-md hover:bg-[#73161C] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {stage === 'charging' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Initiating Transfer...
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                Send {formatGiftAmount(currentGhsAmount, 'GHS')} to Wallet
              </>
            )}
          </button>

          {(stage === 'awaiting-approval' || (txReference && stage !== 'settled')) && (
            <button
              type="button"
              disabled={stage === 'verifying'}
              onClick={() => handleVerifyAndDisburse()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#143328] bg-white border border-[#143328]/40 rounded-md hover:bg-[#143328] hover:text-white transition-colors whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${stage === 'verifying' ? 'animate-spin' : ''}`}
              />
              Verify & Credit Wallet
            </button>
          )}
        </div>

        {gift.enabled && (
          <button
            type="button"
            onClick={() => {
              onUpdateGift({
                enabled: false,
                momoVerified: false,
                momoDisbursementStatus: undefined,
                momoReference: undefined,
              });
              setStage('idle');
              setStatusMessage('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#615D56] hover:text-[#8C1D24] border border-[#DCD4C6] rounded-md bg-white transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove Gift
          </button>
        )}
      </div>

      <div className="flex items-start gap-2 text-[11px] text-[#615D56] leading-relaxed">
        <ShieldCheck className="w-3.5 h-3.5 text-[#143328] shrink-0 mt-0.5" />
        <span>
          Once you approve the Mobile Money prompt on your phone, Winterpress verifies
          settlement and dispatches the exact GH₵ amount straight to the recipient&apos;s
          verified MoMo or T-Cash wallet via Paystack Transfers.
        </span>
      </div>
    </div>
  );
}
