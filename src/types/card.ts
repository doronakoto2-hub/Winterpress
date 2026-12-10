export type CardThemeId =
  | 'pine-cabin'
  | 'botanical-wreath'
  | 'midnight-village'
  | 'fireside-hearth'
  | 'north-star'
  | 'evergreen-monogram';

export type PaperStyleId = 'ivory' | 'pine' | 'midnight' | 'oxblood';

export type AnimationEffectId =
  | 'snowfall'
  | 'starlight'
  | 'aurora'
  | 'embers'
  | 'none';

export type AnimationIntensity = 'subtle' | 'lively';

export type TypographyStyleId = 'heirloom' | 'editorial' | 'modern';

export type WaxSealColorId = 'crimson' | 'gold' | 'evergreen' | 'midnight';

export type GiftCurrencyId = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'GHS';

export type GiftMethodId =
  | 'venmo'
  | 'paypal'
  | 'cashapp'
  | 'zelle'
  | 'payment-link'
  | 'mtn-momo'
  | 't-cash';

export type GiftDeliveryMode = 'confirmation' | 'claim-link';

export type GhanaMomoNetwork = 'mtn-momo' | 't-cash';

export interface GiftConfig {
  enabled: boolean;
  amount: number;
  currency: GiftCurrencyId;
  method: GiftMethodId;
  deliveryMode: GiftDeliveryMode;
  handleOrUrl: string;
  note: string;
  momoNumber?: string;
  momoRecipientName?: string;
  momoReference?: string;
  momoVerified?: boolean;
  momoDisbursementStatus?: 'disbursed' | 'queued' | 'pending';
}

export interface CardConfig {
  theme: CardThemeId;
  paper: PaperStyleId;
  typography: TypographyStyleId;
  coverHeadline: string;
  coverSubtitle: string;
  recipient: string;
  message: string;
  signOff: string;
  sender: string;
  animation: AnimationEffectId;
  intensity: AnimationIntensity;
  sealColor: WaxSealColorId;
  sealMonogram: string;
  playChime: boolean;
  gift: GiftConfig;
}

export interface SavedDraft {
  id: string;
  updatedAt: number;
  label: string;
  config: CardConfig;
}

export interface CardThemeOption {
  id: CardThemeId;
  title: string;
  subtitle: string;
  imagePath?: string;
  defaultPaper: PaperStyleId;
  defaultAnimation: AnimationEffectId;
  accentHex: string;
}

export const CARD_THEMES: CardThemeOption[] = [
  {
    id: 'pine-cabin',
    title: 'Twilight Timber Cabin',
    subtitle: 'Gouache woodland retreat',
    imagePath: '/src/assets/images/card_art_pine_cabin_1796857370905.jpg',
    defaultPaper: 'pine',
    defaultAnimation: 'snowfall',
    accentHex: '#143328',
  },
  {
    id: 'botanical-wreath',
    title: 'Winter Holly Wreath',
    subtitle: 'Botanical cotton press',
    imagePath: '/src/assets/images/card_art_botanical_wreath_1796857371147.jpg',
    defaultPaper: 'ivory',
    defaultAnimation: 'starlight',
    accentHex: '#8C1D24',
  },
  {
    id: 'midnight-village',
    title: 'Midnight Village Square',
    subtitle: 'Starlit storybook edition',
    imagePath: '/src/assets/images/card_art_midnight_village_1796857371791.jpg',
    defaultPaper: 'midnight',
    defaultAnimation: 'snowfall',
    accentHex: '#1E2D4A',
  },
  {
    id: 'fireside-hearth',
    title: 'Christmas Eve Hearth',
    subtitle: 'Warm candlelight gouache',
    imagePath: '/src/assets/images/card_art_fireside_hearth_1796857371534.jpg',
    defaultPaper: 'oxblood',
    defaultAnimation: 'embers',
    accentHex: '#7A2326',
  },
  {
    id: 'north-star',
    title: 'Letterpress North Star',
    subtitle: 'Foil & line engraving',
    defaultPaper: 'midnight',
    defaultAnimation: 'aurora',
    accentHex: '#B68D40',
  },
  {
    id: 'evergreen-monogram',
    title: 'Heirloom Pine Crest',
    subtitle: 'Minimalist embossed crest',
    defaultPaper: 'ivory',
    defaultAnimation: 'starlight',
    accentHex: '#143328',
  },
];

export interface PaperStyleOption {
  id: PaperStyleId;
  name: string;
  bgClass: string;
  textClass: string;
  mutedTextClass: string;
  borderClass: string;
  swatchHex: string;
  isDark: boolean;
}

export const PAPER_STYLES: Record<PaperStyleId, PaperStyleOption> = {
  ivory: {
    id: 'ivory',
    name: 'Warm Ivory Cotton',
    bgClass: 'bg-[#FBF9F4]',
    textClass: 'text-[#1C1B19]',
    mutedTextClass: 'text-[#615D56]',
    borderClass: 'border-[#E6E0D4]',
    swatchHex: '#FBF9F4',
    isDark: false,
  },
  pine: {
    id: 'pine',
    name: 'Deep Pine Forest',
    bgClass: 'bg-[#122B22]',
    textClass: 'text-[#F6F3EC]',
    mutedTextClass: 'text-[#B9C8C0]',
    borderClass: 'border-[#254A3C]',
    swatchHex: '#122B22',
    isDark: true,
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Cobalt',
    bgClass: 'bg-[#131E33]',
    textClass: 'text-[#F4F6FA]',
    mutedTextClass: 'text-[#B4C0D6]',
    borderClass: 'border-[#263859]',
    swatchHex: '#131E33',
    isDark: true,
  },
  oxblood: {
    id: 'oxblood',
    name: 'Oxblood Velvet',
    bgClass: 'bg-[#4E1418]',
    textClass: 'text-[#FAF5F2]',
    mutedTextClass: 'text-[#DFC2C0]',
    borderClass: 'border-[#712429]',
    swatchHex: '#4E1418',
    isDark: true,
  },
};

export interface WaxSealOption {
  id: WaxSealColorId;
  name: string;
  hex: string;
  rimHex: string;
}

export const WAX_SEAL_COLORS: Record<WaxSealColorId, WaxSealOption> = {
  crimson: {
    id: 'crimson',
    name: 'Oxblood Crimson',
    hex: '#8C1D24',
    rimHex: '#681217',
  },
  gold: {
    id: 'gold',
    name: 'Antique Gold',
    hex: '#B68D40',
    rimHex: '#8D6B2A',
  },
  evergreen: {
    id: 'evergreen',
    name: 'Evergreen Wax',
    hex: '#173C2E',
    rimHex: '#0F2A1F',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Indigo',
    hex: '#1D2C49',
    rimHex: '#121D33',
  },
};

export const GIFT_CURRENCIES: Record<
  GiftCurrencyId,
  { code: GiftCurrencyId; symbol: string; label: string }
> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  CAD: { code: 'CAD', symbol: 'C$', label: 'CAD (C$)' },
  GHS: { code: 'GHS', symbol: 'GH₵', label: 'GHS (₵)' },
};

export const GIFT_METHODS: Array<{
  id: GiftMethodId;
  label: string;
  placeholder: string;
  supportsDirectLink: boolean;
}> = [
  {
    id: 'mtn-momo',
    label: 'MTN MoMo',
    placeholder: '024 XXX XXXX · MTN Mobile Money',
    supportsDirectLink: false,
  },
  {
    id: 't-cash',
    label: 'Telecel Cash (T-Cash)',
    placeholder: '020 / 050 XXX XXXX · Telecel Cash',
    supportsDirectLink: false,
  },
  {
    id: 'paypal',
    label: 'PayPal',
    placeholder: 'yourhandle or https://paypal.me/yourhandle',
    supportsDirectLink: true,
  },
  {
    id: 'venmo',
    label: 'Venmo',
    placeholder: '@yourhandle or https://venmo.com/u/yourhandle',
    supportsDirectLink: true,
  },
  {
    id: 'cashapp',
    label: 'Cash App',
    placeholder: '$cashtag or https://cash.app/$cashtag',
    supportsDirectLink: true,
  },
  {
    id: 'zelle',
    label: 'Zelle / Bank',
    placeholder: 'Sent via Zelle · Check your email or banking app',
    supportsDirectLink: false,
  },
  {
    id: 'payment-link',
    label: 'Gift / Claim Link',
    placeholder: 'https://...',
    supportsDirectLink: true,
  },
];

export const GIFT_PURPOSE_PRESETS: Array<{ label: string; note: string }> = [
  { label: 'Coffee & Treats', note: 'For warm winter coffee & sweet holiday treats' },
  { label: 'Books & Music', note: 'Pick out a favorite book or record for the cozy season' },
  { label: 'Holiday Dinner', note: 'Enjoy a festive dinner out on us this season' },
  { label: 'Travel Fund', note: 'Towards your next bright adventure in the New Year' },
];

export const MESSAGE_PRESETS: Array<{
  id: string;
  label: string;
  coverHeadline: string;
  coverSubtitle: string;
  message: string;
  signOff: string;
}> = [
  {
    id: 'warm-family',
    label: 'Warm Family',
    coverHeadline: 'Merry Christmas',
    coverSubtitle: 'Peace, warmth & winter cheer',
    message:
      'May your home be filled with the quiet glow of candlelight, the laughter of loved ones gathered close, and peaceful moments that linger well into the New Year.',
    signOff: 'With warmth and love,',
  },
  {
    id: 'poetic-winter',
    label: 'Poetic Winter',
    coverHeadline: 'Season’s Greetings',
    coverSubtitle: 'Under a quiet winter sky',
    message:
      'As snow settles softly over the closing year, we’re sending gratitude for every shared memory and wishing you bright horizons, steady joy, and unhurried mornings ahead.',
    signOff: 'Warmest winter wishes,',
  },
  {
    id: 'cozy-cheer',
    label: 'Cozy & Playful',
    coverHeadline: 'Joy & Merriment',
    coverSubtitle: 'From our hearth to yours',
    message:
      'Wishing you an abundance of spiced cider, warm wool socks, generous second helpings, and a sparkling holiday season surrounded by your favorite people.',
    signOff: 'Cheers & happy holidays,',
  },
  {
    id: 'new-year',
    label: 'Christmas & New Year',
    coverHeadline: 'Peace & Joy',
    coverSubtitle: 'Celebrating the season together',
    message:
      'Thinking of you fondly this Christmas. Thank you for bringing so much kindness into our year—may 2027 bring health, adventure, and every good thing.',
    signOff: 'With heartfelt gratitude,',
  },
];

export const DEFAULT_GIFT_CONFIG: GiftConfig = {
  enabled: false,
  amount: 50,
  currency: 'USD',
  method: 'paypal',
  deliveryMode: 'confirmation',
  handleOrUrl: '',
  note: 'For warm winter coffee & sweet holiday treats',
};

export const DEFAULT_CARD_CONFIG: CardConfig = {
  theme: 'botanical-wreath',
  paper: 'ivory',
  typography: 'heirloom',
  coverHeadline: 'Merry Christmas',
  coverSubtitle: 'Peace, warmth & winter cheer',
  recipient: 'Dear Clara & Mateo,',
  message:
    'May your home be filled with the quiet glow of candlelight, the laughter of loved ones gathered close, and peaceful moments that linger well into the New Year.',
  signOff: 'With warmth and love,',
  sender: 'The Miller Family',
  animation: 'snowfall',
  intensity: 'subtle',
  sealColor: 'crimson',
  sealMonogram: 'M',
  playChime: true,
  gift: DEFAULT_GIFT_CONFIG,
};
