import { useEffect, useState } from 'react';
import { Eye, Gift, MailOpen, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import {
  CARD_THEMES,
  CardConfig,
  DEFAULT_CARD_CONFIG,
  GiftConfig,
  SavedDraft,
} from './types/card';
import {
  formatGiftAmount,
  loadActiveDraft,
  loadSavedDrafts,
  readSharedCardFromLocation,
  removeDraftFromShelf,
  saveActiveDraft,
  saveDraftToShelf,
} from './utils/shareCodec';
import { CardStage, CardStageView } from './components/CardStage';
import { StudioControls, StudioTab } from './components/StudioControls';
import { EnvelopeReveal } from './components/EnvelopeReveal';
import { ShareModal } from './components/ShareModal';
import { GiftPage } from './components/GiftPage';

export default function App() {
  const [sharedRecipientCard, setSharedRecipientCard] = useState<CardConfig | null>(() =>
    readSharedCardFromLocation()
  );
  const [config, setConfig] = useState<CardConfig>(() => loadActiveDraft());
  const [activePage, setActivePage] = useState<'studio' | 'gift'>('studio');
  const [stageView, setStageView] = useState<CardStageView>('cover');
  const [activeTab, setActiveTab] = useState<StudioTab>('artwork');
  const [animationPaused, setAnimationPaused] = useState(false);
  const [previewingEnvelope, setPreviewingEnvelope] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [drafts, setDrafts] = useState<SavedDraft[]>(() => loadSavedDrafts());
  const [draftSavedFlash, setDraftSavedFlash] = useState(false);

  // Sync studio edits to localStorage
  useEffect(() => {
    if (!sharedRecipientCard) {
      saveActiveDraft(config);
    }
  }, [config, sharedRecipientCard]);

  // Listen for browser back/forward navigation if user transitions from shared link to studio
  useEffect(() => {
    const onPopState = () => {
      setSharedRecipientCard(readSharedCardFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handlePatchConfig = (patch: Partial<CardConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateGift = (patch: Partial<GiftConfig>) => {
    setConfig((prev) => ({
      ...prev,
      gift: { ...prev.gift, ...patch },
    }));
  };

  const handleSaveDraft = () => {
    const updated = saveDraftToShelf(drafts, config);
    setDrafts(updated);
    setDraftSavedFlash(true);
    setTimeout(() => setDraftSavedFlash(false), 2000);
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => removeDraftFromShelf(prev, id));
  };

  const handleExitRecipientMode = () => {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.search = '';
    cleanUrl.hash = '';
    window.history.pushState({}, '', cleanUrl.toString());
    setSharedRecipientCard(null);
  };

  // Recipient Mode when someone opens a shared link (?c=...)
  if (sharedRecipientCard) {
    return (
      <EnvelopeReveal
        config={sharedRecipientCard}
        isRecipientMode
        onCreateOwn={handleExitRecipientMode}
      />
    );
  }

  // Studio "Preview as Recipient" mode
  if (previewingEnvelope) {
    return (
      <EnvelopeReveal
        config={config}
        isRecipientMode={false}
        onExitPreview={() => setPreviewingEnvelope(false)}
      />
    );
  }

  const activeTheme =
    CARD_THEMES.find((t) => t.id === config.theme) || CARD_THEMES[0];

  const jumpToTab = (tab: StudioTab) => {
    setActivePage('studio');
    setActiveTab(tab);
    setTimeout(() => {
      document.getElementById('card-studio')?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  const openGiftPage = () => {
    setActivePage('gift');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1C1B19] flex flex-col">
      {/* Top Bar Contract: 3 zones — single wordmark, concise nav links, 1 primary CTA */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E6E0D4]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActivePage('studio')}
            className="font-display text-2xl font-semibold tracking-tight text-[#1C1B19] whitespace-nowrap shrink-0 text-left"
          >
            Winterpress
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#524E47]"
          >
            <button
              type="button"
              onClick={() => jumpToTab('artwork')}
              className={`hover:text-[#1C1B19] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'studio' && activeTab === 'artwork'
                  ? 'text-[#1C1B19] underline'
                  : ''
              }`}
            >
              Editions
            </button>
            <button
              type="button"
              onClick={() => {
                setStageView('inside');
                jumpToTab('message');
              }}
              className={`hover:text-[#1C1B19] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'studio' && activeTab === 'message'
                  ? 'text-[#1C1B19] underline'
                  : ''
              }`}
            >
              Message
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('motion')}
              className={`hover:text-[#1C1B19] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'studio' && activeTab === 'motion'
                  ? 'text-[#1C1B19] underline'
                  : ''
              }`}
            >
              Animations
            </button>
            <button
              type="button"
              onClick={openGiftPage}
              className={`hover:text-[#1C1B19] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'gift' ? 'text-[#8C1D24] underline font-semibold' : ''
              }`}
            >
              Send Gift
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePage('studio');
                setTimeout(() => {
                  document
                    .getElementById('saved-drafts')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }, 40);
              }}
              className="hover:text-[#1C1B19] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Drafts
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#143328] text-[#FAF8F4] rounded-md hover:bg-[#1D4738] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#143328]"
            >
              Share Card
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {activePage === 'gift' ? (
          <GiftPage
            config={config}
            onUpdateGift={handleUpdateGift}
            onBackToStudio={() => {
              setActivePage('studio');
              setStageView('inside');
            }}
            onShareCard={() => setShareOpen(true)}
          />
        ) : (
          <>
        {/* Editorial Intro */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-8 pb-6 border-b border-[#E6E0D4]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#8C1D24] tracking-[0.14em] uppercase">
                Holiday Card Atelier · Season 2026
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C1B19] leading-[1.08] text-balance">
                Craft an animated Christmas card worth keeping.
              </h1>
            </div>
            <p className="text-sm text-[#5C574F] max-w-md leading-relaxed">
              Choose an illustrated edition, compose your personal holiday note, layer
              snowfall or starlight motion, and send a wax-sealed link to friends and
              family.
            </p>
          </div>
        </section>

        {/* Main Studio Workspace */}
        <section
          id="card-studio"
          className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 lg:py-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Live Interactive Card Stage */}
            <div className="lg:col-span-7 flex flex-col items-center bg-[#EFEAE0]/65 border border-[#E6E0D4] rounded-lg p-5 sm:p-8 paper-grain">
              {/* Stage Toolbar */}
              <div className="w-full flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#E2DBCD]">
                <div className="flex items-center gap-1 p-1 bg-[#E6E0D4]/80 rounded-md">
                  <button
                    type="button"
                    onClick={() => setStageView('cover')}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                      stageView === 'cover'
                        ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                        : 'text-[#5C574F] hover:text-[#1C1B19]'
                    }`}
                  >
                    Front Cover
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageView('inside')}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                      stageView === 'inside'
                        ? 'bg-[#FAF8F4] text-[#1C1B19] shadow-sm'
                        : 'text-[#5C574F] hover:text-[#1C1B19]'
                    }`}
                  >
                    Inside Spread
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {config.animation !== 'none' && (
                    <button
                      type="button"
                      onClick={() => setAnimationPaused((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1B19] bg-white border border-[#DCD4C6] rounded-md hover:border-[#143328] transition-colors whitespace-nowrap shrink-0"
                    >
                      {animationPaused ? (
                        <>
                          <Play className="w-3 h-3" />
                          Resume Motion
                        </>
                      ) : (
                        <>
                          <Pause className="w-3 h-3" />
                          Pause Motion
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setPreviewingEnvelope(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#143328] bg-white border border-[#143328]/35 rounded-md hover:bg-[#143328] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview Envelope
                  </button>
                </div>
              </div>

              {/* Card Rendering */}
              <CardStage
                config={config}
                view={stageView}
                onChangeView={setStageView}
                animationPaused={animationPaused}
              />

              {/* Subtle unboxed stage caption */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-[#615D56]">
                <span>{activeTheme.title}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">
                  {config.animation === 'none'
                    ? 'Still Print'
                    : `${config.animation} animation`}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {stageView === 'cover'
                    ? 'Click card to open inside spread'
                    : 'Viewing inside personal message'}
                </span>
              </div>
            </div>

            {/* Right Column: Studio Controls */}
            <div className="lg:col-span-5">
              <StudioControls
                config={config}
                activeTab={activeTab}
                onTabChange={(tab) => {
                  setActiveTab(tab);
                  if (tab === 'message' || tab === 'momo') setStageView('inside');
                  if (tab === 'artwork') setStageView('cover');
                }}
                onChange={handlePatchConfig}
                onUpdateGift={handleUpdateGift}
                onSaveDraft={handleSaveDraft}
                draftSavedFlash={draftSavedFlash}
              />

              {/* Direct Primary Share, Gift & Reset Row */}
              <div className="mt-6 pt-5 border-t border-[#E6E0D4] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setConfig(DEFAULT_CARD_CONFIG);
                      setStageView('cover');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#615D56] hover:text-[#1C1B19] transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>

                  <button
                    type="button"
                    onClick={openGiftPage}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C1D24] hover:underline transition-colors whitespace-nowrap shrink-0"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    {config.gift.enabled
                      ? `Gift: ${formatGiftAmount(config.gift.amount, config.gift.currency)}`
                      : 'Enclose Monetary Gift'}
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewingEnvelope(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#1C1B19] bg-white border border-[#DCD4C6] rounded-md hover:border-[#143328] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MailOpen className="w-3.5 h-3.5 text-[#8C1D24]" />
                    Test Reveal
                  </button>
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="px-5 py-2.5 text-xs font-semibold bg-[#8C1D24] text-white rounded-md hover:bg-[#73161C] transition-colors whitespace-nowrap shrink-0"
                  >
                    Get Share Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Saved Drafts Shelf */}
        <section
          id="saved-drafts"
          className="max-w-[1320px] mx-auto px-5 sm:px-8 py-10 border-t border-[#E6E0D4]"
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1B19]">
                Saved Card Drafts
              </h2>
              <p className="text-xs text-[#615D56] mt-0.5">
                Keep tailored greetings for different family members and friends ready to
                reopen.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="self-start sm:self-auto px-3.5 py-2 text-xs font-medium text-[#143328] border border-[#143328]/35 rounded-md hover:bg-[#143328] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Save Current Card
            </button>
          </div>

          {drafts.length === 0 ? (
            <div className="py-10 px-6 border border-dashed border-[#D6CEC0] rounded-lg text-center">
              <p className="text-sm text-[#5C574F]">
                No saved drafts yet. Click <span className="font-semibold text-[#1C1B19]">Save Draft</span>{' '}
                while customizing to store multiple cards for friends and family.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {drafts.map((draft) => {
                const draftTheme =
                  CARD_THEMES.find((t) => t.id === draft.config.theme) || CARD_THEMES[0];
                const dateLabel = new Date(draft.updatedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });
                return (
                  <div
                    key={draft.id}
                    className="bg-white border border-[#E2DBCD] rounded-md p-4 flex flex-col justify-between gap-4 hover:border-[#B9B0A0] transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#615D56]">
                        <span>{draftTheme.title}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dateLabel}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#1C1B19] truncate">
                        {draft.label}
                      </h3>
                      <p className="mt-1 text-xs text-[#5C574F] line-clamp-2 leading-relaxed">
                        {draft.config.message}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#EFEAE0]">
                      <button
                        type="button"
                        onClick={() => {
                          setConfig(draft.config);
                          setStageView('cover');
                          document
                            .getElementById('card-studio')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-xs font-semibold text-[#143328] hover:underline whitespace-nowrap shrink-0"
                      >
                        Load into Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(draft.id)}
                        aria-label={`Delete draft ${draft.label}`}
                        className="p-1.5 text-[#777168] hover:text-[#8C1D24] rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
          </>
        )}
      </main>

      <footer className="border-t border-[#E6E0D4] py-6 px-5 sm:px-8">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#615D56]">
          <span>Winterpress · Bespoke Digital Holiday Stationery</span>
          <span>Links carry your complete card design with zero sign-in required</span>
        </div>
      </footer>

      <ShareModal
        isOpen={shareOpen}
        config={config}
        onClose={() => setShareOpen(false)}
        onPreviewRecipient={() => setPreviewingEnvelope(true)}
      />
    </div>
  );
}
