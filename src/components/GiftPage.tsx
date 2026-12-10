import { useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Gift, ShieldCheck, Trash2 } from 'lucide-react';
import {
  CardConfig,
  GIFT_CURRENCIES,
  GIFT_METHODS,
  GIFT_PURPOSE_PRESETS,
  GiftConfig,
  GiftCurrencyId,
  GiftDeliveryMode,
  GiftMethodId,
  PAPER_STYLES,
} from '../types/card';
import {
  clampGiftAmount,
  formatGiftAmount,
  isValidHttpsUrl,
  resolveSafeGiftUrl,
} from '../utils/shareCodec';
import { WaxSeal } from './CardMotifs';
import { GhanaMomoTab } from './GhanaMomoTab';

interface GiftPageProps {
  config: CardConfig;
  onUpdateGift: (patch: Partial<GiftConfig>) => void;
  onBackToStudio: () => void;
  onShareCard: () => void;
}

const PRESET_AMOUNTS = [25, 50, 100, 150, 250];
const INTL_CURRENCIES: GiftCurrencyId[] = ['USD', 'EUR', 'GBP', 'CAD'];
const INTL_METHODS = GIFT_METHODS.filter(
  (m) => m.id !== 'mtn-momo' && m.id !== 't-cash'
);

export function GiftPage({
  config,
  onUpdateGift,
  onBackToStudio,
  onShareCard,
}: GiftPageProps) {
  const [giftTab, setGiftTab] = useState<'ghs' | 'intl'>(
    config.gift.currency === 'GHS' ||
      config.gift.method === 'mtn-momo' ||
      config.gift.method === 't-cash'
      ? 'ghs'
      : 'ghs'
  );
  const [attachedFlash, setAttachedFlash] = useState(false);
  const gift = config.gift;
  const paper = PAPER_STYLES[config.paper];
  const currencyMeta = GIFT_CURRENCIES[gift.currency];
  const methodMeta =
    GIFT_METHODS.find((m) => m.id === gift.method) || GIFT_METHODS[0];

  const safeLink = resolveSafeGiftUrl({ ...gift, enabled: true });
  const rawInput = gift.handleOrUrl.trim();
  const hasInvalidUrlScheme =
    gift.deliveryMode === 'claim-link' &&
    rawInput.length > 0 &&
    (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawInput) || rawInput.startsWith('//')) &&
    !isValidHttpsUrl(rawInput);

  const needsFullHttpsUrl =
    gift.deliveryMode === 'claim-link' &&
    gift.method === 'payment-link' &&
    rawInput.length > 0 &&
    !isValidHttpsUrl(rawInput);

  const recipientDisplay =
    config.recipient.replace(/^dear\s+/i, '').replace(/[,!]+$/, '').trim() ||
    'Your Recipient';

  const handleAttachGift = () => {
    onUpdateGift({
      enabled: true,
      amount: clampGiftAmount(gift.amount, gift.currency),
    });
    setAttachedFlash(true);
    setTimeout(() => setAttachedFlash(false), 2400);
  };

  const switchToTab = (tab: 'ghs' | 'intl') => {
    setGiftTab(tab);
    if (tab === 'ghs') {
      onUpdateGift({
        currency: 'GHS',
        method: gift.method === 't-cash' ? 't-cash' : 'mtn-momo',
        deliveryMode: 'confirmation',
      });
    } else if (
      gift.currency === 'GHS' ||
      gift.method === 'mtn-momo' ||
      gift.method === 't-cash'
    ) {
      onUpdateGift({
        currency: 'USD',
        method: 'paypal',
      });
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 lg:py-10">
      {/* Header Row */}
      <div className="pb-6 border-b border-[#E6E0D4] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToStudio}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C574F] hover:text-[#1C1B19] transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Card Studio
          </button>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C1B19] leading-[1.08] text-balance">
            Enclose a Monetary Gift
          </h1>
          <p className="mt-2 text-sm text-[#5C574F] max-w-2xl leading-relaxed">
            Send Ghanaian Cedis via MTN MoMo or Telecel Cash (T-Cash), or attach an
            international transfer slip or claim link right inside your Christmas card.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#615D56] shrink-0">
          <span>
            {gift.enabled ? 'Gift slip attached to card' : 'Not yet attached to card'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums font-medium text-[#1C1B19]">
            {formatGiftAmount(gift.amount, gift.currency)} {gift.currency}
          </span>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Live Gift Slip Preview */}
        <div className="lg:col-span-6 bg-[#EFEAE0]/65 border border-[#E6E0D4] rounded-lg p-6 sm:p-8 paper-grain flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-4 mb-6 border-b border-[#E2DBCD]">
            <span className="text-xs font-semibold text-[#1C1B19]">
              Gift Enclosure Preview
            </span>
            <span className="text-xs text-[#615D56]">
              {gift.momoVerified ? 'Verified Mobile Money' : 'Matches your card stock'}
            </span>
          </div>

          {/* Tactile Voucher / Holiday Check Card */}
          <div
            className={`w-full max-w-[500px] rounded-[6px] border ${paper.bgClass} ${paper.borderClass} shadow-[0_20px_50px_-14px_rgba(24,20,16,0.22)] p-7 sm:p-8 relative overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className={`text-[11px] font-mono-stamp uppercase tracking-[0.16em] ${paper.mutedTextClass}`}
                >
                  {gift.currency === 'GHS'
                    ? 'Mobile Money Gift Slip'
                    : 'Holiday Gift Enclosure'}
                </p>
                <p className={`mt-1 font-display italic text-xl ${paper.textClass}`}>
                  For {recipientDisplay}
                </p>
              </div>
              <WaxSeal
                color={config.sealColor}
                monogram={config.sealMonogram}
                size={46}
              />
            </div>

            <div className="my-7 py-6 border-y border-current/12 flex flex-col items-center text-center">
              <span
                className={`text-[11px] uppercase tracking-[0.16em] ${paper.mutedTextClass}`}
              >
                Gifted Amount
              </span>
              <p
                className={`mt-1 font-display font-semibold text-5xl sm:text-6xl tabular-nums tracking-tight ${paper.textClass}`}
              >
                {formatGiftAmount(gift.amount, gift.currency)}
              </p>
              <span
                className={`mt-1 text-xs font-mono-stamp tracking-wider ${paper.mutedTextClass}`}
              >
                {gift.currency} · {methodMeta.label}
                {gift.momoVerified
                  ? gift.momoDisbursementStatus === 'disbursed'
                    ? ' · Wallet Credited'
                    : ' · Payout Dispatched'
                  : ''}
              </span>
            </div>

            {gift.note && (
              <p
                className={`font-display italic text-lg text-center ${paper.textClass} text-balance`}
              >
                “{gift.note}”
              </p>
            )}

            <div className="mt-6 pt-5 border-t border-current/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className={`text-[11px] uppercase tracking-wider ${paper.mutedTextClass}`}>
                  From
                </p>
                <p className={`font-display font-semibold text-base ${paper.textClass}`}>
                  {config.sender || 'Warm Wishes'}
                </p>
              </div>

              {safeLink ? (
                <a
                  href={safeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    paper.isDark
                      ? 'bg-[#FAF8F4] text-[#143328] hover:bg-[#EFE9DC]'
                      : 'bg-[#143328] text-[#FAF8F4] hover:bg-[#1D4738]'
                  }`}
                >
                  Open {methodMeta.label} Link
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className={`text-xs ${paper.mutedTextClass} text-right`}>
                  {gift.momoRecipientName || gift.momoNumber
                    ? [gift.momoRecipientName, gift.momoNumber].filter(Boolean).join(' · ')
                    : gift.handleOrUrl.trim()
                      ? gift.handleOrUrl.trim()
                      : `${methodMeta.label} transfer enclosed`}
                </span>
              )}
            </div>
          </div>

          {/* Security & Privacy Assurance */}
          <div className="mt-6 w-full max-w-[500px] flex items-start gap-2.5 text-xs text-[#615D56] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#143328] shrink-0 mt-0.5" />
            <p>
              Mobile money prompts and transaction verification run securely on the server
              without storing PINs, passwords, or bank credentials.
            </p>
          </div>
        </div>

        {/* Right Column: Gift Tabs & Builder */}
        <div className="lg:col-span-6 space-y-6">
          {/* Channel Tabs: GHS MoMo/T-Cash vs International */}
          <div
            className="grid grid-cols-2 gap-1 p-1 bg-[#EFEAE0] rounded-lg border border-[#E2DBCD]"
            role="tablist"
            aria-label="Monetary gift channel"
          >
            <button
              type="button"
              role="tab"
              aria-selected={giftTab === 'ghs'}
              onClick={() => switchToTab('ghs')}
              className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                giftTab === 'ghs'
                  ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                  : 'text-[#5C574F] hover:text-[#1C1B19]'
              }`}
            >
              Ghana MoMo & T-Cash (₵)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={giftTab === 'intl'}
              onClick={() => switchToTab('intl')}
              className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                giftTab === 'intl'
                  ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                  : 'text-[#5C574F] hover:text-[#1C1B19]'
              }`}
            >
              International & Links
            </button>
          </div>

          {giftTab === 'ghs' ? (
            <GhanaMomoTab config={config} onUpdateGift={onUpdateGift} />
          ) : (
            <div className="space-y-7">
              {/* 01. Currency & Amount */}
              <section className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-sm font-semibold text-[#1C1B19]">
                    01. Gift Amount & Currency
                  </h2>
                  <span className="text-xs text-[#615D56]">Up to 10,000 per card</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {INTL_CURRENCIES.map((code) => {
                    const selected = gift.currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onUpdateGift({ currency: code })}
                        className={`py-2 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                          selected
                            ? 'border-[#143328] bg-white text-[#1C1B19] ring-1 ring-[#143328]'
                            : 'border-[#E2DBCD] bg-white/60 text-[#524E47] hover:border-[#B9B0A0]'
                        }`}
                      >
                        {GIFT_CURRENCIES[code].label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {PRESET_AMOUNTS.map((amt) => {
                    const selected = gift.amount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => onUpdateGift({ amount: amt })}
                        className={`py-2.5 px-2 text-xs font-semibold tabular-nums rounded-md border transition-colors whitespace-nowrap ${
                          selected
                            ? 'border-[#143328] bg-[#143328] text-white'
                            : 'border-[#DCD4C6] bg-white text-[#1C1B19] hover:border-[#143328]'
                        }`}
                      >
                        {currencyMeta.symbol}
                        {amt}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="gift-custom-amount"
                    className="block text-xs font-medium text-[#524E47] mb-1.5"
                  >
                    Custom Amount ({gift.currency})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-[#615D56]">
                      {currencyMeta.symbol}
                    </span>
                    <input
                      id="gift-custom-amount"
                      type="number"
                      min={1}
                      max={10000}
                      step="1"
                      value={gift.amount}
                      onChange={(e) => {
                        const parsed = parseFloat(e.target.value);
                        onUpdateGift({
                          amount: Number.isNaN(parsed)
                            ? 1
                            : clampGiftAmount(parsed, gift.currency),
                        });
                      }}
                      className="w-full pl-9 pr-4 py-2.5 text-sm font-medium tabular-nums bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                    />
                  </div>
                </div>
              </section>

              {/* 02. Payment Method & Delivery */}
              <section className="pt-6 border-t border-[#E6E0D4] space-y-4">
                <h2 className="text-sm font-semibold text-[#1C1B19]">
                  02. Payment Channel & Delivery
                </h2>

                <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFEAE0] rounded-md border border-[#E2DBCD]">
                  {(
                    [
                      { id: 'confirmation', label: 'Transfer Note' },
                      { id: 'claim-link', label: 'Attach Claim / Pay Link' },
                    ] as Array<{ id: GiftDeliveryMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateGift({ deliveryMode: mode.id })}
                      className={`px-3 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        gift.deliveryMode === mode.id
                          ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                          : 'text-[#5C574F] hover:text-[#1C1B19]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {INTL_METHODS.map((method) => {
                    const selected = gift.method === method.id;
                    const disabled =
                      gift.deliveryMode === 'claim-link' && !method.supportsDirectLink;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => onUpdateGift({ method: method.id as GiftMethodId })}
                        className={`px-3 py-2.5 text-xs font-medium rounded-md border text-left transition-colors whitespace-nowrap ${
                          disabled
                            ? 'border-[#ECE6DA] bg-[#F5F2EC] text-[#A29B90] cursor-not-allowed'
                            : selected
                              ? 'border-[#143328] bg-white text-[#1C1B19] ring-1 ring-[#143328]'
                              : 'border-[#DCD4C6] bg-white/70 text-[#1C1B19] hover:border-[#B9B0A0]'
                        }`}
                      >
                        {method.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="gift-handle-url"
                    className="block text-xs font-medium text-[#524E47] mb-1.5"
                  >
                    {gift.deliveryMode === 'claim-link'
                      ? `${methodMeta.label} Handle or HTTPS Link`
                      : 'Transfer Reference or Instruction (Optional)'}
                  </label>
                  <input
                    id="gift-handle-url"
                    type="text"
                    maxLength={180}
                    value={gift.handleOrUrl}
                    onChange={(e) => onUpdateGift({ handleOrUrl: e.target.value })}
                    placeholder={methodMeta.placeholder}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-[#1C1B19] focus:outline-none ${
                      hasInvalidUrlScheme || needsFullHttpsUrl
                        ? 'border-[#8C1D24] focus:border-[#8C1D24]'
                        : 'border-[#DCD4C6] focus:border-[#143328]'
                    }`}
                  />
                  {hasInvalidUrlScheme && (
                    <p className="mt-1.5 text-xs text-[#8C1D24]">
                      For safety, payment links must start with https:// (or enter just your
                      username handle).
                    </p>
                  )}
                  {needsFullHttpsUrl && !hasInvalidUrlScheme && (
                    <p className="mt-1.5 text-xs text-[#8C1D24]">
                      Enter a complete https:// gift card or payment URL.
                    </p>
                  )}
                  {gift.deliveryMode === 'claim-link' && safeLink && (
                    <p className="mt-1.5 text-xs text-[#143328] truncate">
                      Verified link preview: {safeLink}
                    </p>
                  )}
                </div>
              </section>

              {/* 03. Gift Purpose Note */}
              <section className="pt-6 border-t border-[#E6E0D4] space-y-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-sm font-semibold text-[#1C1B19]">
                    03. Gift Dedication Note
                  </h2>
                  <span className="text-[11px] text-[#777168] tabular-nums">
                    {gift.note.length}/160
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {GIFT_PURPOSE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onUpdateGift({ note: preset.note })}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] hover:border-[#143328] transition-colors whitespace-nowrap"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  maxLength={160}
                  value={gift.note}
                  onChange={(e) => onUpdateGift({ note: e.target.value })}
                  placeholder="For warm winter coffee & sweet holiday treats"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                />
              </section>

              {/* Intl Action Row */}
              <div className="pt-6 border-t border-[#E6E0D4] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAttachGift}
                    disabled={hasInvalidUrlScheme || needsFullHttpsUrl}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      hasInvalidUrlScheme || needsFullHttpsUrl
                        ? 'bg-[#D6CEC0] text-[#777168] cursor-not-allowed'
                        : attachedFlash
                          ? 'bg-[#143328] text-white'
                          : 'bg-[#8C1D24] text-white hover:bg-[#73161C]'
                    }`}
                  >
                    {attachedFlash ? (
                      <>
                        <Check className="w-4 h-4" />
                        Gift Attached to Card
                      </>
                    ) : (
                      <>
                        <Gift className="w-4 h-4" />
                        {gift.enabled ? 'Update Gift Enclosure' : 'Attach Gift to Card'}
                      </>
                    )}
                  </button>

                  {gift.enabled && (
                    <button
                      type="button"
                      onClick={() => onUpdateGift({ enabled: false })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#615D56] hover:text-[#8C1D24] border border-[#DCD4C6] rounded-md bg-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove Gift
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Shared Studio / Share Footer */}
          <div className="pt-5 border-t border-[#E6E0D4] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToStudio}
              className="text-xs font-semibold text-[#143328] hover:underline whitespace-nowrap shrink-0"
            >
              View Inside Card →
            </button>
            <button
              type="button"
              onClick={onShareCard}
              className="px-4 py-2.5 text-xs font-semibold bg-[#143328] text-white rounded-md hover:bg-[#1D4738] transition-colors whitespace-nowrap shrink-0"
            >
              Share Card & Gift
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
