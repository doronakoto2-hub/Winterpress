import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Gift } from 'lucide-react';
import {
  CARD_THEMES,
  CardConfig,
  GIFT_METHODS,
  PAPER_STYLES,
} from '../types/card';
import { formatGiftAmount, resolveSafeGiftUrl } from '../utils/shareCodec';
import { FestiveCanvas } from './FestiveCanvas';
import {
  EvergreenCrestEngraving,
  InnerSpreadSprig,
  NorthStarEngraving,
  WaxSeal,
} from './CardMotifs';

export type CardStageView = 'cover' | 'inside';

interface CardStageProps {
  config: CardConfig;
  view: CardStageView;
  onChangeView: (view: CardStageView) => void;
  animationPaused?: boolean;
  compact?: boolean;
}

export function CardStage({
  config,
  view,
  onChangeView,
  animationPaused = false,
  compact = false,
}: CardStageProps) {
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const theme = CARD_THEMES.find((t) => t.id === config.theme) || CARD_THEMES[0];
  const paper = PAPER_STYLES[config.paper];

  const headlineFontClass =
    config.typography === 'heirloom'
      ? 'font-display italic font-semibold tracking-tight'
      : config.typography === 'editorial'
        ? 'font-display font-semibold tracking-wide'
        : 'font-sans-ui font-semibold tracking-tight';

  const bodyFontClass =
    config.typography === 'modern'
      ? 'font-sans-ui text-[15px] leading-relaxed'
      : 'font-display text-[19px] md:text-[21px] leading-[1.6]';

  const hasImage = Boolean(theme.imagePath) && !imgError[theme.id];
  const safeGiftUrl = resolveSafeGiftUrl(config.gift);
  const giftMethodLabel =
    GIFT_METHODS.find((m) => m.id === config.gift.method)?.label ?? 'Gift';

  return (
    <div className="relative w-full flex flex-col items-center">
      <AnimatePresence mode="wait">
        {view === 'cover' ? (
          <motion.div
            key="card-cover"
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onChangeView('inside')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('inside');
              }
            }}
            aria-label="Card front cover. Click to open inside message."
            className={`group relative w-full ${
              compact ? 'max-w-[400px]' : 'max-w-[440px]'
            } aspect-[3/4] rounded-[6px] overflow-hidden cursor-pointer select-none border ${
              paper.bgClass
            } ${paper.borderClass} shadow-[0_24px_60px_-15px_rgba(24,20,16,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143328]`}
          >
            {/* Outer cotton mat & artwork frame */}
            <div className="absolute inset-0 p-4 sm:p-5 flex flex-col">
              <div className="relative flex-1 overflow-hidden rounded-[3px] border border-black/8">
                {hasImage ? (
                  <img
                    src={theme.imagePath}
                    alt={theme.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgError((prev) => ({ ...prev, [theme.id]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />
                ) : theme.id === 'north-star' ? (
                  <div
                    className={`w-full h-full ${paper.bgClass} flex items-center justify-center p-2`}
                  >
                    <NorthStarEngraving isDark={paper.isDark} />
                  </div>
                ) : theme.id === 'evergreen-monogram' ? (
                  <div
                    className={`w-full h-full ${paper.bgClass} flex items-center justify-center p-2`}
                  >
                    <EvergreenCrestEngraving isDark={paper.isDark} />
                  </div>
                ) : (
                  /* Zero-broken-image fallback mesh */
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                    style={{
                      background: `linear-gradient(155deg, ${theme.accentHex} 0%, #1c1b19 100%)`,
                    }}
                  >
                    <InnerSpreadSprig isDark />
                    <p className="mt-3 font-display text-xl text-[#FAF8F4]">
                      {theme.title}
                    </p>
                  </div>
                )}

                {/* Subtle bottom scrim only for photo-illustrated themes to ensure 4.5:1 text contrast if needed */}
                {hasImage && (
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Cover letterpress typography footer */}
              <div className="pt-4 pb-1 px-2 text-center">
                <h2
                  className={`${headlineFontClass} ${paper.textClass} text-[28px] sm:text-[32px] leading-[1.1] text-balance`}
                >
                  {config.coverHeadline || 'Merry Christmas'}
                </h2>
                {config.coverSubtitle && (
                  <p
                    className={`mt-1.5 text-[12px] tracking-[0.14em] uppercase ${paper.mutedTextClass}`}
                  >
                    {config.coverSubtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Live Festive Animation Canvas Overlay */}
            <FestiveCanvas
              effect={config.animation}
              intensity={config.intensity}
              paused={animationPaused}
              isDarkSurface={paper.isDark || hasImage}
              className="absolute inset-0 w-full h-full z-10"
            />
          </motion.div>
        ) : (
          <motion.div
            key="card-inside"
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full max-w-[760px] rounded-[6px] overflow-hidden border ${paper.bgClass} ${paper.borderClass} shadow-[0_24px_60px_-15px_rgba(24,20,16,0.22)] paper-grain`}
          >
            {/* Open 2-Page Greeting Card Spread */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 min-h-[460px] md:min-h-[500px]">
              {/* Left Inner Page — Dedication & Botanical Engraving */}
              <div
                className={`relative p-8 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r ${paper.borderClass}`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-stamp tracking-widest uppercase opacity-65">
                  <span className={paper.mutedTextClass}>Winter 2026</span>
                  <span className={paper.mutedTextClass}>No. 1225</span>
                </div>

                <div className="my-auto py-6 flex flex-col items-center text-center">
                  <InnerSpreadSprig isDark={paper.isDark} />
                  <p
                    className={`mt-4 font-display italic text-lg ${paper.mutedTextClass} max-w-[24ch] text-balance`}
                  >
                    “{config.coverSubtitle || 'Peace, warmth & winter cheer'}”
                  </p>

                  {config.gift.enabled && (
                    <div
                      className={`relative z-30 mt-6 w-full rounded-md border px-4 py-4 text-center ${
                        paper.isDark
                          ? 'border-white/20 bg-white/6'
                          : 'border-[#D9D0C1] bg-[#F5F0E6]/90'
                      }`}
                    >
                      <div
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono-stamp uppercase tracking-widest ${paper.mutedTextClass}`}
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Monetary Gift Enclosed</span>
                      </div>
                      <p
                        className={`mt-1.5 font-display font-semibold text-3xl tabular-nums ${paper.textClass}`}
                      >
                        {formatGiftAmount(config.gift.amount, config.gift.currency)}{' '}
                        <span className="text-xs font-mono-stamp font-normal opacity-80">
                          {config.gift.currency}
                        </span>
                      </p>
                      {config.gift.note && (
                        <p className={`mt-1 text-xs italic ${paper.mutedTextClass}`}>
                          {config.gift.note}
                        </p>
                      )}

                      {safeGiftUrl ? (
                        <a
                          href={safeGiftUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded transition-colors ${
                            paper.isDark
                              ? 'bg-[#FAF8F4] text-[#143328] hover:bg-[#EFE9DC]'
                              : 'bg-[#143328] text-[#FAF8F4] hover:bg-[#1D4738]'
                          }`}
                        >
                          Claim via {giftMethodLabel}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <div className={`mt-2 text-[11px] space-y-0.5 ${paper.mutedTextClass}`}>
                          <p className="font-medium">
                            {config.gift.momoVerified
                              ? config.gift.momoDisbursementStatus === 'disbursed'
                                ? `Credited to ${giftMethodLabel} Wallet`
                                : `Dispatched to ${giftMethodLabel} Wallet`
                              : giftMethodLabel}
                          </p>
                          {(config.gift.momoRecipientName || config.gift.momoNumber || config.gift.handleOrUrl.trim()) && (
                            <p className="opacity-85">
                              {config.gift.momoRecipientName || config.gift.momoNumber
                                ? [
                                    config.gift.momoRecipientName,
                                    config.gift.momoNumber,
                                    config.gift.momoReference
                                      ? `Ref ${config.gift.momoReference}`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')
                                : config.gift.handleOrUrl.trim()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-center">
                  <WaxSeal
                    color={config.sealColor}
                    monogram={config.sealMonogram}
                    size={54}
                  />
                </div>
              </div>

              {/* Right Inner Page — Personal Message */}
              <div className="relative p-8 sm:p-10 flex flex-col justify-between">
                <div>
                  <p
                    className={`font-display italic text-2xl sm:text-[26px] ${paper.textClass}`}
                  >
                    {config.recipient || 'Dear Friends,'}
                  </p>

                  <div className="mt-6">
                    <p
                      className={`${bodyFontClass} ${paper.textClass} whitespace-pre-line`}
                    >
                      {config.message ||
                        'Wishing you warmth, quiet joy, and bright days ahead.'}
                    </p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-current/10">
                  <p className={`text-sm ${paper.mutedTextClass}`}>
                    {config.signOff || 'With warmth,'}
                  </p>
                  <p
                    className={`mt-1 font-display font-semibold text-2xl ${paper.textClass}`}
                  >
                    {config.sender || 'Your Friends'}
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle Festive Canvas Overlay inside the open spread too */}
            <FestiveCanvas
              effect={config.animation}
              intensity={config.intensity}
              paused={animationPaused}
              isDarkSurface={paper.isDark}
              className="absolute inset-0 w-full h-full z-20 opacity-75"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
