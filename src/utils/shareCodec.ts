import {
  AnimationEffectId,
  AnimationIntensity,
  CardConfig,
  CardThemeId,
  DEFAULT_CARD_CONFIG,
  DEFAULT_GIFT_CONFIG,
  GIFT_CURRENCIES,
  GiftConfig,
  GiftCurrencyId,
  GiftDeliveryMode,
  GiftMethodId,
  PaperStyleId,
  SavedDraft,
  TypographyStyleId,
  WaxSealColorId,
} from '../types/card';

const VALID_THEMES: CardThemeId[] = [
  'pine-cabin',
  'botanical-wreath',
  'midnight-village',
  'fireside-hearth',
  'north-star',
  'evergreen-monogram',
];
const VALID_PAPERS: PaperStyleId[] = ['ivory', 'pine', 'midnight', 'oxblood'];
const VALID_ANIMATIONS: AnimationEffectId[] = [
  'snowfall',
  'starlight',
  'aurora',
  'embers',
  'none',
];
const VALID_INTENSITIES: AnimationIntensity[] = ['subtle', 'lively'];
const VALID_TYPOGRAPHY: TypographyStyleId[] = ['heirloom', 'editorial', 'modern'];
const VALID_SEALS: WaxSealColorId[] = ['crimson', 'gold', 'evergreen', 'midnight'];
const VALID_CURRENCIES: GiftCurrencyId[] = ['USD', 'EUR', 'GBP', 'CAD', 'GHS'];
const VALID_GIFT_METHODS: GiftMethodId[] = [
  'venmo',
  'paypal',
  'cashapp',
  'zelle',
  'payment-link',
  'mtn-momo',
  't-cash',
];
const VALID_DELIVERY_MODES: GiftDeliveryMode[] = ['confirmation', 'claim-link'];

const DRAFTS_STORAGE_KEY = 'winterpress_saved_drafts_v1';
const CURRENT_DRAFT_KEY = 'winterpress_active_draft_v1';

interface CompactGiftPayload {
  e?: number;
  a?: number;
  u?: string;
  m?: string;
  d?: string;
  h?: string;
  n?: string;
  mn?: string;
  mnm?: string;
  mr?: string;
  mv?: number;
  mds?: string;
}

interface CompactPayload {
  t?: string;
  p?: string;
  y?: string;
  h?: string;
  s?: string;
  r?: string;
  m?: string;
  o?: string;
  f?: string;
  a?: string;
  i?: string;
  c?: string;
  g?: string;
  ch?: number;
  gf?: CompactGiftPayload;
}

/**
 * Validates and resolves a safe https:// URL for payment or claim links.
 * Blocks javascript:, data:, http:, and malformed handles.
 */
export function resolveSafeGiftUrl(gift: GiftConfig): string | null {
  if (!gift.enabled || gift.deliveryMode !== 'claim-link') return null;
  const raw = gift.handleOrUrl.trim();
  if (!raw) return null;

  // If user pasted a full URL, enforce strict https:// scheme
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) || raw.startsWith('//')) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:') return null;
      return parsed.toString();
    } catch {
      return null;
    }
  }

  // Otherwise construct a safe provider URL from sanitized handle
  const cleanHandle = raw.replace(/^[@$]+/, '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!cleanHandle) return null;

  const safeAmount = clampGiftAmount(gift.amount);
  if (gift.method === 'paypal') {
    return `https://paypal.me/${encodeURIComponent(cleanHandle)}/${safeAmount}`;
  }
  if (gift.method === 'venmo') {
    return `https://venmo.com/u/${encodeURIComponent(cleanHandle)}`;
  }
  if (gift.method === 'cashapp') {
    return `https://cash.app/$${encodeURIComponent(cleanHandle)}/${safeAmount}`;
  }
  return null;
}

export function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function clampGiftAmount(amount: number, currency?: GiftCurrencyId): number {
  if (!Number.isFinite(amount)) return DEFAULT_GIFT_CONFIG.amount;
  const max = currency === 'GHS' ? 20000 : 10000;
  return Math.min(max, Math.max(1, Math.round(amount * 100) / 100));
}

export function formatGiftAmount(amount: number, currency: GiftCurrencyId): string {
  const safeAmount = clampGiftAmount(amount, currency);
  const symbol = GIFT_CURRENCIES[currency]?.symbol ?? '$';
  const formatted = Number.isInteger(safeAmount)
    ? safeAmount.toLocaleString('en-US')
    : safeAmount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return `${symbol}${formatted}`;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64Url: string): Uint8Array {
  const padded = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLen);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeCardToToken(config: CardConfig): string {
  const payload: CompactPayload = {
    t: config.theme,
    p: config.paper,
    y: config.typography,
    h: config.coverHeadline,
    s: config.coverSubtitle,
    r: config.recipient,
    m: config.message,
    o: config.signOff,
    f: config.sender,
    a: config.animation,
    i: config.intensity,
    c: config.sealColor,
    g: config.sealMonogram,
    ch: config.playChime ? 1 : 0,
  };

  if (config.gift?.enabled) {
    payload.gf = {
      e: 1,
      a: clampGiftAmount(config.gift.amount, config.gift.currency),
      u: config.gift.currency,
      m: config.gift.method,
      d: config.gift.deliveryMode,
      h: config.gift.handleOrUrl.slice(0, 180),
      n: config.gift.note.slice(0, 160),
      mn: config.gift.momoNumber?.slice(0, 24) || undefined,
      mnm: config.gift.momoRecipientName?.slice(0, 80) || undefined,
      mr: config.gift.momoReference?.slice(0, 80) || undefined,
      mv: config.gift.momoVerified ? 1 : undefined,
      mds: config.gift.momoDisbursementStatus || undefined,
    };
  }

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function buildShareUrl(config: CardConfig): string {
  const token = encodeCardToToken(config);
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('c', token);
  return url.toString();
}

export function decodeCardFromToken(token: string): CardConfig | null {
  try {
    if (!token || token.length > 10000) return null;
    const bytes = base64UrlToBytes(token.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactPayload;
    if (!parsed || typeof parsed !== 'object') return null;

    const theme = VALID_THEMES.includes(parsed.t as CardThemeId)
      ? (parsed.t as CardThemeId)
      : DEFAULT_CARD_CONFIG.theme;
    const paper = VALID_PAPERS.includes(parsed.p as PaperStyleId)
      ? (parsed.p as PaperStyleId)
      : DEFAULT_CARD_CONFIG.paper;
    const typography = VALID_TYPOGRAPHY.includes(parsed.y as TypographyStyleId)
      ? (parsed.y as TypographyStyleId)
      : DEFAULT_CARD_CONFIG.typography;
    const animation = VALID_ANIMATIONS.includes(parsed.a as AnimationEffectId)
      ? (parsed.a as AnimationEffectId)
      : DEFAULT_CARD_CONFIG.animation;
    const intensity = VALID_INTENSITIES.includes(parsed.i as AnimationIntensity)
      ? (parsed.i as AnimationIntensity)
      : DEFAULT_CARD_CONFIG.intensity;
    const sealColor = VALID_SEALS.includes(parsed.c as WaxSealColorId)
      ? (parsed.c as WaxSealColorId)
      : DEFAULT_CARD_CONFIG.sealColor;

    const rawGift = parsed.gf;
    const decodedCurrency =
      rawGift && VALID_CURRENCIES.includes(rawGift.u as GiftCurrencyId)
        ? (rawGift.u as GiftCurrencyId)
        : DEFAULT_GIFT_CONFIG.currency;
    const gift: GiftConfig =
      rawGift && rawGift.e === 1
        ? {
            enabled: true,
            amount: clampGiftAmount(Number(rawGift.a), decodedCurrency),
            currency: decodedCurrency,
            method: VALID_GIFT_METHODS.includes(rawGift.m as GiftMethodId)
              ? (rawGift.m as GiftMethodId)
              : DEFAULT_GIFT_CONFIG.method,
            deliveryMode: VALID_DELIVERY_MODES.includes(rawGift.d as GiftDeliveryMode)
              ? (rawGift.d as GiftDeliveryMode)
              : DEFAULT_GIFT_CONFIG.deliveryMode,
            handleOrUrl:
              typeof rawGift.h === 'string' ? rawGift.h.slice(0, 180) : '',
            note:
              typeof rawGift.n === 'string'
                ? rawGift.n.slice(0, 160)
                : DEFAULT_GIFT_CONFIG.note,
            momoNumber:
              typeof rawGift.mn === 'string' ? rawGift.mn.slice(0, 24) : undefined,
            momoRecipientName:
              typeof rawGift.mnm === 'string' ? rawGift.mnm.slice(0, 80) : undefined,
            momoReference:
              typeof rawGift.mr === 'string' ? rawGift.mr.slice(0, 80) : undefined,
            momoVerified: rawGift.mv === 1,
            momoDisbursementStatus:
              rawGift.mds === 'disbursed' ||
              rawGift.mds === 'queued' ||
              rawGift.mds === 'pending'
                ? rawGift.mds
                : undefined,
          }
        : { ...DEFAULT_GIFT_CONFIG };

    return {
      theme,
      paper,
      typography,
      coverHeadline:
        typeof parsed.h === 'string'
          ? parsed.h.slice(0, 80)
          : DEFAULT_CARD_CONFIG.coverHeadline,
      coverSubtitle:
        typeof parsed.s === 'string'
          ? parsed.s.slice(0, 100)
          : DEFAULT_CARD_CONFIG.coverSubtitle,
      recipient:
        typeof parsed.r === 'string'
          ? parsed.r.slice(0, 80)
          : DEFAULT_CARD_CONFIG.recipient,
      message:
        typeof parsed.m === 'string'
          ? parsed.m.slice(0, 900)
          : DEFAULT_CARD_CONFIG.message,
      signOff:
        typeof parsed.o === 'string'
          ? parsed.o.slice(0, 80)
          : DEFAULT_CARD_CONFIG.signOff,
      sender:
        typeof parsed.f === 'string'
          ? parsed.f.slice(0, 80)
          : DEFAULT_CARD_CONFIG.sender,
      animation,
      intensity,
      sealColor,
      sealMonogram:
        typeof parsed.g === 'string'
          ? parsed.g.slice(0, 3).toUpperCase()
          : DEFAULT_CARD_CONFIG.sealMonogram,
      playChime: parsed.ch !== 0,
      gift,
    };
  } catch {
    return null;
  }
}

export function readSharedCardFromLocation(): CardConfig | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('c');
    if (token) {
      return decodeCardFromToken(token);
    }
    if (window.location.hash.startsWith('#c=')) {
      return decodeCardFromToken(window.location.hash.slice(3));
    }
    return null;
  } catch {
    return null;
  }
}

export function loadActiveDraft(): CardConfig {
  try {
    const raw = localStorage.getItem(CURRENT_DRAFT_KEY);
    if (!raw) return DEFAULT_CARD_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CardConfig>;
    return {
      ...DEFAULT_CARD_CONFIG,
      ...parsed,
      gift: {
        ...DEFAULT_GIFT_CONFIG,
        ...(parsed.gift ?? {}),
      },
    };
  } catch {
    return DEFAULT_CARD_CONFIG;
  }
}

export function saveActiveDraft(config: CardConfig): void {
  try {
    localStorage.setItem(CURRENT_DRAFT_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSavedDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((d: SavedDraft) => ({
          ...d,
          config: {
            ...DEFAULT_CARD_CONFIG,
            ...d.config,
            gift: {
              ...DEFAULT_GIFT_CONFIG,
              ...(d.config?.gift ?? {}),
            },
          },
        }))
      : [];
  } catch {
    return [];
  }
}

export function saveDraftToShelf(drafts: SavedDraft[], config: CardConfig): SavedDraft[] {
  const label =
    config.recipient.replace(/^dear\s+/i, '').replace(/[,!]+$/, '').trim() ||
    config.coverHeadline ||
    'Holiday Card';
  const nextDraft: SavedDraft = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: Date.now(),
    label: label.slice(0, 48),
    config: {
      ...config,
      gift: { ...config.gift },
    },
  };
  const updated = [nextDraft, ...drafts].slice(0, 8);
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function removeDraftFromShelf(drafts: SavedDraft[], id: string): SavedDraft[] {
  const updated = drafts.filter((d) => d.id !== id);
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}
