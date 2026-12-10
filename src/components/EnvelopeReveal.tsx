import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, MailOpen, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CardConfig } from '../types/card';
import { formatGiftAmount } from '../utils/shareCodec';
import { CardStage, CardStageView } from './CardStage';
import { WaxSeal } from './CardMotifs';
import { FestiveCanvas } from './FestiveCanvas';
import { playFestiveChime } from '../utils/soundChime';

interface EnvelopeRevealProps {
  config: CardConfig;
  isRecipientMode?: boolean;
  onCreateOwn?: () => void;
  onExitPreview?: () => void;
}

export function EnvelopeReveal({
  config,
  isRecipientMode = false,
  onCreateOwn,
  onExitPreview,
}: EnvelopeRevealProps) {
  const [opened, setOpened] = useState(false);
  const [cardView, setCardView] = useState<CardStageView>('cover');
  const [soundEnabled, setSoundEnabled] = useState(config.playChime);

  const recipientLabel = config.recipient.replace(/[,!]+$/, '').trim() || 'Dear Friend';

  const handleOpenEnvelope = () => {
    if (soundEnabled) {
      playFestiveChime();
    }
    setOpened(true);
    setCardView('cover');
  };

  const handleReplay = () => {
    setOpened(false);
    setCardView('cover');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#11241D] text-[#FAF8F4] flex flex-col justify-between overflow-hidden">
      {/* Ambient full-backdrop festive animation */}
      <FestiveCanvas
        effect={config.animation === 'none' ? 'starlight' : config.animation}
        intensity="subtle"
        isDarkSurface
        className="absolute inset-0 w-full h-full opacity-55"
      />

      {/* Quiet Top Bar */}
      <header className="relative z-20 flex items-center justify-between gap-6 px-6 py-5 border-b border-white/10">
        <span className="font-display text-2xl font-semibold tracking-tight text-[#FAF8F4] whitespace-nowrap shrink-0">
          Winterpress
        </span>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#E5E0D5] border border-white/15 rounded-md hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D9B872]"
            aria-label={soundEnabled ? 'Mute chime audio' : 'Enable chime audio'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Chime On' : 'Chime Off'}</span>
          </button>

          {isRecipientMode && onCreateOwn ? (
            <button
              type="button"
              onClick={onCreateOwn}
              className="px-4 py-2 text-xs font-semibold bg-[#FAF8F4] text-[#143328] rounded-md hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D9B872]"
            >
              Create Your Own Card
            </button>
          ) : onExitPreview ? (
            <button
              type="button"
              onClick={onExitPreview}
              className="px-4 py-2 text-xs font-semibold bg-[#FAF8F4] text-[#143328] rounded-md hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D9B872]"
            >
              Back to Studio
            </button>
          ) : null}
        </div>
      </header>

      {/* Main Stage */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-5 py-10">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="sealed-envelope"
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[540px] flex flex-col items-center"
            >
              <p className="text-xs tracking-[0.18em] uppercase text-[#C9D6CE] mb-5 text-center">
                A holiday card awaits · December 2026
              </p>

              {/* Tactile Paper Envelope */}
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="group relative w-full aspect-[4/3] bg-[#F6F1E7] text-[#1C1B19] rounded-[6px] border border-[#DFD5C3] shadow-[0_28px_70px_rgba(0,0,0,0.45)] overflow-hidden text-left cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B872]"
                aria-label={`Open holiday card for ${recipientLabel}`}
              >
                {/* Envelope Flap SVG Lines */}
                <svg
                  viewBox="0 0 540 405"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="0,0 540,0 270,215"
                    fill="#EFE8DA"
                    stroke="#DDD2BE"
                    strokeWidth="1.5"
                  />
                  <line x1="0" y1="405" x2="215" y2="175" stroke="#E2D8C7" strokeWidth="1.2" />
                  <line x1="540" y1="405" x2="325" y2="175" stroke="#E2D8C7" strokeWidth="1.2" />
                </svg>

                {/* Postmark Stamp top-right */}
                <div className="relative z-10 flex justify-between items-start p-6 sm:p-7">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B655C]">
                      From
                    </p>
                    <p className="font-display font-semibold text-base text-[#1C1B19]">
                      {config.sender || 'Warm Wishes'}
                    </p>
                  </div>
                  <div className="text-right font-mono-stamp text-[10px] uppercase tracking-widest text-[#777067] border border-[#CFC4B0] px-2.5 py-1.5 rounded-sm">
                    Dec 2026 · Air Mail
                  </div>
                </div>

                {/* Central Wax Seal */}
                <div className="relative z-10 flex flex-col items-center justify-center mt-2 sm:mt-4">
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    <WaxSeal
                      color={config.sealColor}
                      monogram={config.sealMonogram}
                      size={78}
                    />
                  </div>
                </div>

                {/* Recipient Addressing Bottom */}
                <div className="relative z-10 mt-6 sm:mt-8 px-6 sm:px-8 pb-6 text-center">
                  <p className="font-display italic text-2xl sm:text-[30px] text-[#1C1B19] leading-tight">
                    {recipientLabel}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#8C1D24] group-hover:underline">
                    <MailOpen className="w-3.5 h-3.5" />
                    Tap wax seal to open card
                  </p>
                </div>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="revealed-card"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[820px] flex flex-col items-center"
            >
              {/* Card View Toggle */}
              <div className="mb-6 flex items-center gap-1 p-1 bg-white/10 rounded-lg border border-white/15">
                <button
                  type="button"
                  onClick={() => setCardView('cover')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    cardView === 'cover'
                      ? 'bg-[#FAF8F4] text-[#143328]'
                      : 'text-[#E5E0D5] hover:text-white'
                  }`}
                >
                  Front Cover
                </button>
                <button
                  type="button"
                  onClick={() => setCardView('inside')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    cardView === 'inside'
                      ? 'bg-[#FAF8F4] text-[#143328]'
                      : 'text-[#E5E0D5] hover:text-white'
                  }`}
                >
                  Open Inside Message
                </button>
              </div>

              <CardStage
                config={config}
                view={cardView}
                onChangeView={setCardView}
              />

              {/* Helpful action row below card */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                {cardView === 'cover' ? (
                  <button
                    type="button"
                    onClick={() => setCardView('inside')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#FAF8F4] text-[#143328] rounded-md hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0"
                  >
                    {config.gift?.enabled ? (
                      <>
                        <Gift className="w-4 h-4 text-[#8C1D24]" />
                        Open Message & {formatGiftAmount(config.gift.amount, config.gift.currency)} Gift
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#8C1D24]" />
                        Read Personal Message
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCardView('cover')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#FAF8F4] text-[#143328] rounded-md hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0"
                  >
                    View Illustrated Cover
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#E5E0D5] border border-white/20 rounded-md hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay Envelope
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-20 px-6 py-4 text-center text-xs text-[#A3B8AE] border-t border-white/10">
        Sent with Winterpress · Crafted to be opened and kept
      </footer>
    </div>
  );
}
