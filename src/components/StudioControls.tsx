import { useState } from 'react';
import {
  AnimationEffectId,
  AnimationIntensity,
  CARD_THEMES,
  CardConfig,
  GiftConfig,
  MESSAGE_PRESETS,
  PAPER_STYLES,
  PaperStyleId,
  TypographyStyleId,
  WAX_SEAL_COLORS,
  WaxSealColorId,
} from '../types/card';
import { EvergreenCrestEngraving, NorthStarEngraving, WaxSeal } from './CardMotifs';
import { GhanaMomoTab } from './GhanaMomoTab';

export type StudioTab = 'artwork' | 'message' | 'motion' | 'momo';

interface StudioControlsProps {
  config: CardConfig;
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  onChange: (patch: Partial<CardConfig>) => void;
  onUpdateGift: (patch: Partial<GiftConfig>) => void;
  onSaveDraft: () => void;
  draftSavedFlash: boolean;
}

const ANIMATION_OPTIONS: Array<{
  id: AnimationEffectId;
  label: string;
  description: string;
}> = [
  { id: 'snowfall', label: 'Gentle Snowfall', description: 'Drifting winter flakes' },
  { id: 'starlight', label: 'Golden Starlight', description: 'Twinkling warm glints' },
  { id: 'aurora', label: 'Aurora Shimmer', description: 'Northern lights & frost' },
  { id: 'embers', label: 'Fireside Embers', description: 'Rising hearth sparks' },
  { id: 'none', label: 'Quiet Stillness', description: 'Classic static print' },
];

const TYPOGRAPHY_OPTIONS: Array<{
  id: TypographyStyleId;
  label: string;
  sample: string;
}> = [
  { id: 'heirloom', label: 'Heirloom Italic', sample: 'Merry Christmas' },
  { id: 'editorial', label: 'Classic Serif', sample: 'Season’s Greetings' },
  { id: 'modern', label: 'Modern Sans', sample: 'Warm Holiday Wishes' },
];

export function StudioControls({
  config,
  activeTab,
  onTabChange,
  onChange,
  onUpdateGift,
  onSaveDraft,
  draftSavedFlash,
}: StudioControlsProps) {
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});

  return (
    <div className="w-full flex flex-col">
      {/* Studio Step Tabs — clean segmented bar */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[#EFEAE0] rounded-lg border border-[#E2DBCD]"
        role="tablist"
        aria-label="Card customization sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'artwork'}
          onClick={() => onTabChange('artwork')}
          className={`px-2.5 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'artwork'
              ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
              : 'text-[#5C574F] hover:text-[#1C1B19]'
          }`}
        >
          01. Artwork
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'message'}
          onClick={() => onTabChange('message')}
          className={`px-2.5 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'message'
              ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
              : 'text-[#5C574F] hover:text-[#1C1B19]'
          }`}
        >
          02. Message
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'motion'}
          onClick={() => onTabChange('motion')}
          className={`px-2.5 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'motion'
              ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
              : 'text-[#5C574F] hover:text-[#1C1B19]'
          }`}
        >
          03. Motion
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'momo'}
          onClick={() => onTabChange('momo')}
          className={`px-2.5 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'momo'
              ? 'bg-[#FAF8F4] text-[#8C1D24] shadow-sm font-semibold'
              : 'text-[#5C574F] hover:text-[#1C1B19]'
          }`}
        >
          04. MoMo / T-Cash
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-6 space-y-7">
        {activeTab === 'artwork' && (
          <>
            {/* Theme Artwork Grid */}
            <section aria-labelledby="heading-themes">
              <div className="flex items-baseline justify-between mb-3">
                <h3 id="heading-themes" className="text-sm font-semibold text-[#1C1B19]">
                  Card Edition
                </h3>
                <span className="text-xs text-[#615D56]">6 studio editions</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CARD_THEMES.map((theme) => {
                  const selected = config.theme === theme.id;
                  const showImg = Boolean(theme.imagePath) && !thumbErrors[theme.id];
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() =>
                        onChange({
                          theme: theme.id,
                          paper: theme.defaultPaper,
                          animation: theme.defaultAnimation,
                        })
                      }
                      className={`group text-left rounded-md overflow-hidden border transition-all focus-visible:outline-2 focus-visible:outline-[#143328] ${
                        selected
                          ? 'border-[#143328] ring-1 ring-[#143328] bg-white'
                          : 'border-[#E2DBCD] bg-white/70 hover:border-[#B9B0A0]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0] relative">
                        {showImg ? (
                          <img
                            src={theme.imagePath}
                            alt={theme.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setThumbErrors((prev) => ({ ...prev, [theme.id]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : theme.id === 'north-star' ? (
                          <div className="w-full h-full bg-[#131E33] p-2">
                            <NorthStarEngraving isDark />
                          </div>
                        ) : (
                          <div className="w-full h-full bg-[#FBF9F4] p-2">
                            <EvergreenCrestEngraving isDark={false} />
                          </div>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-semibold text-[#1C1B19] truncate">
                          {theme.title}
                        </p>
                        <p className="text-[11px] text-[#615D56] truncate mt-0.5">
                          {theme.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Paper Stock Selection */}
            <section
              aria-labelledby="heading-paper"
              className="pt-6 border-t border-[#E6E0D4]"
            >
              <h3 id="heading-paper" className="text-sm font-semibold text-[#1C1B19] mb-3">
                Cotton Paper Stock
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {(Object.keys(PAPER_STYLES) as PaperStyleId[]).map((paperId) => {
                  const option = PAPER_STYLES[paperId];
                  const selected = config.paper === paperId;
                  return (
                    <button
                      key={paperId}
                      type="button"
                      onClick={() => onChange({ paper: paperId })}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md border text-left transition-colors ${
                        selected
                          ? 'border-[#143328] bg-white ring-1 ring-[#143328]'
                          : 'border-[#E2DBCD] bg-white/60 hover:border-[#B9B0A0]'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: option.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-[#1C1B19] truncate">
                        {option.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeTab === 'message' && (
          <>
            {/* Quick Seasonal Message Starters */}
            <section aria-labelledby="heading-presets">
              <div className="flex items-baseline justify-between mb-2.5">
                <h3 id="heading-presets" className="text-sm font-semibold text-[#1C1B19]">
                  Message Starters
                </h3>
                <span className="text-xs text-[#615D56]">Click to load & customize</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {MESSAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        coverHeadline: preset.coverHeadline,
                        coverSubtitle: preset.coverSubtitle,
                        message: preset.message,
                        signOff: preset.signOff,
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium text-[#1C1B19] bg-white border border-[#DCD4C6] rounded-md hover:border-[#143328] hover:bg-[#F6F2EA] transition-colors whitespace-nowrap shrink-0"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Front Cover Copy */}
            <section className="pt-5 border-t border-[#E6E0D4] space-y-4">
              <h3 className="text-sm font-semibold text-[#1C1B19]">Front Cover Greeting</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cover-headline"
                    className="block text-xs font-medium text-[#524E47] mb-1.5"
                  >
                    Headline
                  </label>
                  <input
                    id="cover-headline"
                    type="text"
                    maxLength={60}
                    value={config.coverHeadline}
                    onChange={(e) => onChange({ coverHeadline: e.target.value })}
                    placeholder="Merry Christmas"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cover-subtitle"
                    className="block text-xs font-medium text-[#524E47] mb-1.5"
                  >
                    Subtitle
                  </label>
                  <input
                    id="cover-subtitle"
                    type="text"
                    maxLength={80}
                    value={config.coverSubtitle}
                    onChange={(e) => onChange({ coverSubtitle: e.target.value })}
                    placeholder="Peace, warmth & winter cheer"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                  />
                </div>
              </div>
            </section>

            {/* Inside Personal Message */}
            <section className="pt-5 border-t border-[#E6E0D4] space-y-4">
              <h3 className="text-sm font-semibold text-[#1C1B19]">Inside Message</h3>

              <div>
                <label
                  htmlFor="recipient-name"
                  className="block text-xs font-medium text-[#524E47] mb-1.5"
                >
                  Salutation / Recipient
                </label>
                <input
                  id="recipient-name"
                  type="text"
                  maxLength={70}
                  value={config.recipient}
                  onChange={(e) => onChange({ recipient: e.target.value })}
                  placeholder="Dear Clara & Mateo,"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="card-message"
                    className="text-xs font-medium text-[#524E47]"
                  >
                    Personal Note
                  </label>
                  <span className="text-[11px] text-[#777168] tabular-nums">
                    {config.message.length}/600
                  </span>
                </div>
                <textarea
                  id="card-message"
                  rows={4}
                  maxLength={600}
                  value={config.message}
                  onChange={(e) => onChange({ message: e.target.value })}
                  placeholder="Write your heartfelt holiday note..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] leading-relaxed focus:outline-none focus:border-[#143328] resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sign-off"
                    className="block text-xs font-medium text-[#524E47] mb-1.5"
                  >
                    Sign-off
                  </label>
                  <input
                    id="sign-off"
                    type="text"
                    maxLength={60}
                    value={config.signOff}
                    onChange={(e) => onChange({ signOff: e.target.value })}
                    placeholder="With warmth and love,"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sender-name"
                    className="block text-xs font-medium text-[#524E47] mb-1.5"
                  >
                    From / Signature
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    maxLength={60}
                    value={config.sender}
                    onChange={(e) => onChange({ sender: e.target.value })}
                    placeholder="The Miller Family"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                  />
                </div>
              </div>
            </section>

            {/* Typography Style */}
            <section className="pt-5 border-t border-[#E6E0D4]">
              <h3 className="text-sm font-semibold text-[#1C1B19] mb-3">Lettering Style</h3>
              <div className="grid grid-cols-3 gap-2.5">
                {TYPOGRAPHY_OPTIONS.map((opt) => {
                  const selected = config.typography === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ typography: opt.id })}
                      className={`px-3 py-2.5 rounded-md border text-center transition-colors ${
                        selected
                          ? 'border-[#143328] bg-white ring-1 ring-[#143328]'
                          : 'border-[#E2DBCD] bg-white/60 hover:border-[#B9B0A0]'
                      }`}
                    >
                      <span
                        className={`block text-base text-[#1C1B19] ${
                          opt.id === 'heirloom'
                            ? 'font-display italic font-semibold'
                            : opt.id === 'editorial'
                              ? 'font-display font-semibold'
                              : 'font-sans-ui font-semibold text-sm'
                        }`}
                      >
                        Aa
                      </span>
                      <span className="block mt-0.5 text-[11px] font-medium text-[#5C574F] whitespace-nowrap">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeTab === 'motion' && (
          <>
            {/* Festive Animation Picker */}
            <section aria-labelledby="heading-animations">
              <div className="flex items-baseline justify-between mb-3">
                <h3 id="heading-animations" className="text-sm font-semibold text-[#1C1B19]">
                  Festive Animation
                </h3>
                <span className="text-xs text-[#615D56]">Live canvas effect</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ANIMATION_OPTIONS.map((anim) => {
                  const selected = config.animation === anim.id;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => onChange({ animation: anim.id })}
                      className={`px-3.5 py-3 rounded-md border text-left transition-colors ${
                        selected
                          ? 'border-[#143328] bg-white ring-1 ring-[#143328]'
                          : 'border-[#E2DBCD] bg-white/60 hover:border-[#B9B0A0]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#1C1B19]">{anim.label}</p>
                      <p className="text-[11px] text-[#615D56] mt-0.5">
                        {anim.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {config.animation !== 'none' && (
                <div className="mt-4 flex items-center justify-between pt-4 border-t border-[#ECE6DA]">
                  <span className="text-xs font-medium text-[#524E47]">
                    Particle Density
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-[#EFEAE0] rounded-md">
                    {(['subtle', 'lively'] as AnimationIntensity[]).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => onChange({ intensity: level })}
                        className={`px-3 py-1 text-xs font-medium rounded capitalize transition-colors ${
                          config.intensity === level
                            ? 'bg-white text-[#1C1B19] shadow-sm'
                            : 'text-[#615D56] hover:text-[#1C1B19]'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Wax Seal & Monogram */}
            <section className="pt-6 border-t border-[#E6E0D4]">
              <h3 className="text-sm font-semibold text-[#1C1B19] mb-3">
                Envelope Wax Seal
              </h3>
              <div className="flex items-center gap-5">
                <div className="shrink-0">
                  <WaxSeal
                    color={config.sealColor}
                    monogram={config.sealMonogram}
                    size={62}
                  />
                </div>
                <div className="flex-1 space-y-3">
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.keys(WAX_SEAL_COLORS) as WaxSealColorId[]).map((sealId) => {
                      const seal = WAX_SEAL_COLORS[sealId];
                      const selected = config.sealColor === sealId;
                      return (
                        <button
                          key={sealId}
                          type="button"
                          onClick={() => onChange({ sealColor: sealId })}
                          title={seal.name}
                          aria-label={seal.name}
                          className={`h-9 rounded-md border flex items-center justify-center transition-all ${
                            selected
                              ? 'border-[#143328] ring-2 ring-[#143328] ring-offset-1'
                              : 'border-[#DCD4C6] hover:border-[#9E9586]'
                          }`}
                          style={{ backgroundColor: seal.hex }}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="seal-monogram"
                      className="text-xs font-medium text-[#524E47] whitespace-nowrap"
                    >
                      Monogram Initials
                    </label>
                    <input
                      id="seal-monogram"
                      type="text"
                      maxLength={2}
                      value={config.sealMonogram}
                      onChange={(e) =>
                        onChange({ sealMonogram: e.target.value.toUpperCase() })
                      }
                      placeholder="M"
                      className="w-20 px-3 py-1.5 text-center text-sm font-display font-semibold uppercase bg-white border border-[#DCD4C6] rounded-md text-[#1C1B19] focus:outline-none focus:border-[#143328]"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Opening Music-Box Chime */}
            <section className="pt-6 border-t border-[#E6E0D4] flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#1C1B19]">
                  Opening Celesta Chime
                </h3>
                <p className="text-xs text-[#615D56] mt-0.5">
                  Plays a gentle winter chord when friends break the wax seal
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.playChime}
                onClick={() => onChange({ playChime: !config.playChime })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-[#143328] ${
                  config.playChime ? 'bg-[#143328]' : 'bg-[#D6CEC0]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                    config.playChime ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </section>
          </>
        )}

        {activeTab === 'momo' && (
          <GhanaMomoTab config={config} onUpdateGift={onUpdateGift} compact />
        )}
      </div>

      {/* Studio Bottom Action Strip */}
      <div className="mt-8 pt-5 border-t border-[#E6E0D4] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSaveDraft}
          className="px-4 py-2 text-xs font-medium text-[#1C1B19] bg-white border border-[#DCD4C6] rounded-md hover:border-[#143328] transition-colors whitespace-nowrap shrink-0"
        >
          {draftSavedFlash ? 'Saved to Drafts' : 'Save Draft'}
        </button>

        <div className="flex items-center gap-2">
          {activeTab !== 'momo' ? (
            <button
              type="button"
              onClick={() =>
                onTabChange(
                  activeTab === 'artwork'
                    ? 'message'
                    : activeTab === 'message'
                      ? 'motion'
                      : 'momo'
                )
              }
              className="px-4 py-2 text-xs font-semibold text-[#143328] hover:underline whitespace-nowrap shrink-0"
            >
              {activeTab === 'artwork'
                ? 'Next: Customize Message →'
                : activeTab === 'message'
                  ? 'Next: Motion & Wax Seal →'
                  : 'Next: Send GHS MoMo / T-Cash →'}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
