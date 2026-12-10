import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Mail, MessageCircle, Share2, X } from 'lucide-react';
import { CardConfig } from '../types/card';
import { buildShareUrl, formatGiftAmount } from '../utils/shareCodec';

interface ShareModalProps {
  isOpen: boolean;
  config: CardConfig;
  onClose: () => void;
  onPreviewRecipient: () => void;
}

export function ShareModal({
  isOpen,
  config,
  onClose,
  onPreviewRecipient,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shareUrl = buildShareUrl(config);
  const recipientName = config.recipient.replace(/^dear\s+/i, '').replace(/[,!]+$/, '').trim();
  const giftPhrase = config.gift?.enabled
    ? ` with an enclosed ${formatGiftAmount(config.gift.amount, config.gift.currency)} holiday gift`
    : '';
  const shareSummary = recipientName
    ? `${config.sender || 'A friend'} sent a personalized Christmas card for ${recipientName}${giftPhrase}.`
    : `${config.sender || 'A friend'} sent you a personalized Christmas card${giftPhrase}.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback selection copy
      const input = document.getElementById('share-url-input') as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: config.coverHeadline || 'Holiday Card',
          text: shareSummary,
          url: shareUrl,
        });
      } catch {
        // User cancelled native share sheet
      }
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `${config.coverHeadline || 'Merry Christmas'} — A Holiday Card from ${config.sender || 'Us'}`
  )}&body=${encodeURIComponent(
    `${shareSummary}\n\nOpen your wax-sealed card here:\n${shareUrl}`
  )}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${shareSummary} Open your card here: ${shareUrl}`
  )}`;

  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141210]/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div
        className="relative w-full max-w-[520px] bg-[#FAF8F4] text-[#1C1B19] border border-[#DED6C6] rounded-lg shadow-[0_28px_70px_rgba(0,0,0,0.28)] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="share-modal-title"
              className="font-display text-2xl font-semibold text-[#1C1B19]"
            >
              Share Your Holiday Card
            </h2>
            <p className="mt-1 text-xs text-[#615D56] leading-relaxed">
              Anyone with this link opens a sealed envelope addressed to{' '}
              <span className="font-medium text-[#1C1B19]">
                {recipientName || 'your recipient'}
              </span>
              , complete with your animations and message.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="p-2 text-[#615D56] hover:text-[#1C1B19] rounded-md hover:bg-[#EFEAE0] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shareable URL Field */}
        <div className="mt-5">
          <label
            htmlFor="share-url-input"
            className="block text-xs font-medium text-[#524E47] mb-1.5"
          >
            Personal Card Link
          </label>
          <div className="flex items-stretch gap-2">
            <input
              id="share-url-input"
              type="text"
              readOnly
              value={shareUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="flex-1 min-w-0 px-3 py-2 text-xs font-mono-stamp bg-white border border-[#DCD4C6] rounded-md text-[#3E3B35] focus:outline-none focus:border-[#143328]"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                copied
                  ? 'bg-[#143328] text-white'
                  : 'bg-[#8C1D24] text-white hover:bg-[#73161C]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied Link
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </div>

        {/* Direct Channel Actions */}
        <div className="mt-5 pt-5 border-t border-[#E6E0D4] flex flex-wrap items-center gap-2.5">
          <a
            href={mailtoHref}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] hover:border-[#143328] transition-colors whitespace-nowrap shrink-0"
          >
            <Mail className="w-3.5 h-3.5 text-[#8C1D24]" />
            Send via Email
          </a>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] hover:border-[#143328] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#143328]" />
            WhatsApp
          </a>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] hover:border-[#143328] transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5 text-[#143328]" />
              Share Sheet
            </button>
          )}
        </div>

        {/* Test Recipient Experience */}
        <div className="mt-5 pt-4 border-t border-[#E6E0D4] flex items-center justify-between gap-4">
          <span className="text-xs text-[#615D56]">
            Want to see what your recipient experiences?
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onPreviewRecipient();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#143328] hover:underline whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Preview Sealed Envelope
          </button>
        </div>
      </div>
    </div>
  );
}
