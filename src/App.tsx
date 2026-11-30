import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  KeyRound,
  Layers,
  Lock,
  Shield,
  Zap,
} from 'lucide-react';
import { Carrier, PRELOADED_SERVERS, ServerTab } from './data/servers';
import {
  UnlockPayload,
  buildConfigDataUri,
  copyToClipboard,
  decodeUnlockPayload,
  getUnlockParamFromUrl,
  joinServersRaw,
  triggerV2boxImport,
} from './utils/vpn';
import { BrandMark } from './components/BrandMark';
import { ServerCard } from './components/ServerCard';
import { AppDownloads } from './components/AppDownloads';
import { AdminModal } from './components/AdminModal';
import { UnlockScreen } from './components/UnlockScreen';
import { QrModal, QrModalData } from './components/QrModal';
import { Toast, ToastMessage, ToastTone } from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState<ServerTab>('metfone');
  const [adminOpen, setAdminOpen] = useState(false);
  const [qrData, setQrData] = useState<QrModalData | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [copiedBatchKey, setCopiedBatchKey] = useState<string | null>(null);

  const [unlockPayload, setUnlockPayload] = useState<UnlockPayload | null>(null);
  const [unlockIsPreview, setUnlockIsPreview] = useState(false);
  const [invalidUnlockNotice, setInvalidUnlockNotice] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: ToastTone = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Read ?unlock=<base64_payload> on load and browser history navigation
  useEffect(() => {
    const syncFromUrl = () => {
      const raw = getUnlockParamFromUrl();
      if (!raw) {
        setUnlockPayload(null);
        setUnlockIsPreview(false);
        setInvalidUnlockNotice(false);
        return;
      }
      const parsed = decodeUnlockPayload(raw);
      if (parsed) {
        setUnlockPayload(parsed);
        setUnlockIsPreview(false);
        setInvalidUnlockNotice(false);
      } else {
        setUnlockPayload(null);
        setInvalidUnlockNotice(true);
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const metfoneServers = useMemo(
    () => PRELOADED_SERVERS.filter((s) => s.carrier === 'metfone'),
    []
  );
  const cellcardServers = useMemo(
    () => PRELOADED_SERVERS.filter((s) => s.carrier === 'cellcard'),
    []
  );

  const visibleServers = useMemo(() => {
    if (activeTab === 'metfone') return metfoneServers;
    if (activeTab === 'cellcard') return cellcardServers;
    return PRELOADED_SERVERS;
  }, [activeTab, metfoneServers, cellcardServers]);

  const activePackMeta = useMemo(() => {
    if (activeTab === 'metfone') {
      return {
        key: 'metfone',
        titleKm: 'កញ្ចប់ Metfone ទាំងអស់',
        profileName: 'AnajakVIP-Metfone',
        servers: metfoneServers,
      };
    }
    if (activeTab === 'cellcard') {
      return {
        key: 'cellcard',
        titleKm: 'កញ្ចប់ Cellcard ទាំងអស់',
        profileName: 'AnajakVIP-Cellcard',
        servers: cellcardServers,
      };
    }
    return {
      key: 'all',
      titleKm: 'កញ្ចប់ម៉ាស៊ីនមេទាំងអស់ (Metfone & Cellcard)',
      profileName: 'AnajakVIP-All',
      servers: PRELOADED_SERVERS,
    };
  }, [activeTab, metfoneServers, cellcardServers]);

  // One-click Import All using Base64 Data URI for V2box / Happ
  const handleImportAllCarrier = async (
    target: 'happ' | 'v2box',
    scope: ServerTab
  ) => {
    const list =
      scope === 'metfone'
        ? metfoneServers
        : scope === 'cellcard'
          ? cellcardServers
          : PRELOADED_SERVERS;
    const rawMulti = joinServersRaw(list);
    const dataUri = buildConfigDataUri(rawMulti);
    const label =
      scope === 'metfone'
        ? 'Metfone (4 ម៉ាស៊ីនមេ)'
        : scope === 'cellcard'
          ? 'Cellcard (4 ម៉ាស៊ីនមេ)'
          : 'ម៉ាស៊ីនមេទាំងអស់ (8 ម៉ាស៊ីនមេ)';
    const profileName =
      scope === 'metfone'
        ? 'AnajakVIP-Metfone'
        : scope === 'cellcard'
          ? 'AnajakVIP-Cellcard'
          : 'AnajakVIP-All';

    if (target === 'happ') {
      // Copy raw multi-line configs to clipboard (Happ reads clipboard natively) and pass Base64 data URI to happ://add/
      await copyToClipboard(rawMulti);
      window.location.href = `happ://add/${encodeURIComponent(dataUri)}`;
      showToast(
        `បានចម្លង និងនាំចូល ${label} ទៅកាន់ Happ ដោយស្វ័យប្រវត្តិ`,
        'success'
      );
    } else {
      await triggerV2boxImport(rawMulti, profileName);
      showToast(`កំពុងនាំចូល ${label} ទៅកាន់ V2box ដោយស្វ័យប្រវត្តិ`, 'success');
    }
  };

  const handleCopyBatch = async (scope: ServerTab) => {
    const list =
      scope === 'metfone'
        ? metfoneServers
        : scope === 'cellcard'
          ? cellcardServers
          : PRELOADED_SERVERS;
    const rawMulti = joinServersRaw(list);
    const ok = await copyToClipboard(rawMulti);
    if (ok) {
      setCopiedBatchKey(scope);
      showToast(
        `បានចម្លងកូដម៉ាស៊ីនមេចំនួន ${list.length} ទៅកាន់ Clipboard រួចរាល់`,
        'success'
      );
      setTimeout(() => setCopiedBatchKey(null), 1800);
    } else {
      showToast('មិនអាចចម្លងកូដបានទេ សូមព្យាយាមម្ដងទៀត', 'error');
    }
  };

  const handleOpenBatchUnlock = (carrier: Carrier | 'all') => {
    const list =
      carrier === 'metfone'
        ? metfoneServers
        : carrier === 'cellcard'
          ? cellcardServers
          : PRELOADED_SERVERS;
    const note =
      carrier === 'metfone'
        ? 'កញ្ចប់ Metfone ទាំង 4 ម៉ាស៊ីនមេ'
        : carrier === 'cellcard'
          ? 'កញ្ចប់ Cellcard ទាំង 4 ម៉ាស៊ីនមេ'
          : 'កញ្ចប់ម៉ាស៊ីនមេទាំងអស់ (Metfone & Cellcard)';

    setUnlockPayload({
      url: joinServersRaw(list),
      note,
      expiresAt: null,
      oneTime: false,
    });
    setUnlockIsPreview(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackHome = () => {
    setUnlockPayload(null);
    setUnlockIsPreview(false);
    setInvalidUnlockNotice(false);
    if (window.location.search.includes('unlock=') || window.location.hash.includes('unlock=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleOpenQr = (title: string, subtitle: string, value: string) => {
    setQrData({ title, subtitle, value });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#09080A]/90 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={handleBackHome}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#F5F2EE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            <span>
              Anajak<span className="text-[#FACC15]">VIP</span>
            </span>
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="ម៉ឺនុយចម្បង"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B0A8AE]"
          >
            <a
              href="#servers"
              onClick={unlockPayload ? handleBackHome : undefined}
              className="hover:text-[#F5F2EE] transition-colors whitespace-nowrap shrink-0"
            >
              ម៉ាស៊ីនមេ VPN
            </a>
            <a
              href="#guide"
              onClick={unlockPayload ? handleBackHome : undefined}
              className="hover:text-[#F5F2EE] transition-colors whitespace-nowrap shrink-0"
            >
              របៀបប្រើប្រាស់
            </a>
            <a
              href="#apps"
              className="hover:text-[#F5F2EE] transition-colors whitespace-nowrap shrink-0"
            >
              ទាញយកកម្មវិធី
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {invalidUnlockNotice && !unlockPayload && (
          <div className="mb-8 rounded-xl bg-[#1A1215] border border-[#DC2626]/35 p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-semibold text-[#F5F2EE]">លីងភ្ជាប់មិនត្រឹមត្រូវ ឬខូចទ្រង់ទ្រាយ</p>
                <p className="text-xs text-[#B3ACB0] mt-0.5">
                  មិនអាចអានទិន្នន័យពី <span className="font-mono">?unlock=</span> បានទេ។
                  អ្នកអាចជ្រើសរើសម៉ាស៊ីនមេខាងក្រោម ឬស្នើសុំលីងថ្មីពីអ្នកគ្រប់គ្រង។
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleBackHome}
              className="text-xs text-[#FACC15] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              បិទ
            </button>
          </div>
        )}

        {unlockPayload ? (
          <UnlockScreen
            payload={unlockPayload}
            isPreview={unlockIsPreview}
            onBackHome={handleBackHome}
            onNotify={showToast}
            onOpenQr={handleOpenQr}
          />
        ) : (
          <div className="space-y-16">
            {/* Hero Header */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-white/[0.07]">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs sm:text-sm font-medium text-[#EAB308]">
                  AnajakVIP VPN Portal · Metfone & Cellcard
                </p>
                <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight leading-[1.28] text-balance max-w-2xl">
                  ភ្ជាប់ម៉ាស៊ីនមេ VPN ល្បឿនលឿន ដោយចុចតែម្ដង
                </h1>
                <p className="text-sm sm:text-base text-[#B0A8AE] max-w-xl leading-relaxed">
                  នាំចូលការកំណត់ VLESS និង Subscription ដោយផ្ទាល់ទៅកាន់កម្មវិធី Happ និង V2box
                  សម្រាប់ប្រព័ន្ធទូរស័ព្ទ Metfone និង Cellcard យ៉ាងងាយស្រួល។
                </p>
              </div>

              {/* Quick Carrier One-Click Import All Panel */}
              <div className="lg:col-span-5 rounded-xl bg-[#121014] border border-white/[0.08] p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#F5F2EE]">
                    នាំចូលទាំងអស់តាមប្រព័ន្ធ (One-Click Import All)
                  </h2>
                  <span className="text-xs text-[#9A9297] tabular-nums">8 ម៉ាស៊ីនមេ</span>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F87171]">Metfone</p>
                      <p className="text-xs text-[#9A9297] tabular-nums">4 ម៉ាស៊ីនមេ · TH / SG / KH / VN</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleImportAllCarrier('happ', 'metfone')}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Happ All
                      </button>
                      <button
                        type="button"
                        onClick={() => handleImportAllCarrier('v2box', 'metfone')}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#EAB308]/14 hover:bg-[#EAB308]/24 border border-[#EAB308]/35 text-[#FDE047] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        V2box All
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-white/[0.06]">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#FACC15]">Cellcard</p>
                      <p className="text-xs text-[#9A9297] tabular-nums">4 ម៉ាស៊ីនមេ · KH / SG / VN / TH</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleImportAllCarrier('happ', 'cellcard')}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Happ All
                      </button>
                      <button
                        type="button"
                        onClick={() => handleImportAllCarrier('v2box', 'cellcard')}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#EAB308]/14 hover:bg-[#EAB308]/24 border border-[#EAB308]/35 text-[#FDE047] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        V2box All
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Server List & Carrier Tabs */}
            <section id="servers" className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Carrier Segmented Tabs */}
                <div
                  role="tablist"
                  aria-label="ជ្រើសរើសប្រព័ន្ធទូរស័ព្ទ"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#121014] border border-white/[0.08] self-start overflow-x-auto max-w-full"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'metfone'}
                    onClick={() => setActiveTab('metfone')}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'metfone'
                        ? 'bg-[#DC2626] text-white'
                        : 'text-[#A8A0A5] hover:text-[#F5F2EE]'
                    }`}
                  >
                    Metfone <span className="tabular-nums opacity-80">({metfoneServers.length})</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'cellcard'}
                    onClick={() => setActiveTab('cellcard')}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'cellcard'
                        ? 'bg-[#EAB308] text-[#09080A]'
                        : 'text-[#A8A0A5] hover:text-[#F5F2EE]'
                    }`}
                  >
                    Cellcard <span className="tabular-nums opacity-80">({cellcardServers.length})</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'all'}
                    onClick={() => setActiveTab('all')}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'all'
                        ? 'bg-white text-[#09080A]'
                        : 'text-[#A8A0A5] hover:text-[#F5F2EE]'
                    }`}
                  >
                    All Servers{' '}
                    <span className="tabular-nums opacity-80">({PRELOADED_SERVERS.length})</span>
                  </button>
                </div>

                {/* Contextual Active-Tab One-Click Import All Toolbar */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleImportAllCarrier('happ', activeTab)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Import All → Happ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleImportAllCarrier('v2box', activeTab)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#EAB308]/14 hover:bg-[#EAB308]/24 border border-[#EAB308]/35 text-[#FDE047] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Import All → V2box</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyBatch(activeTab)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[#E6E1DF] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedBatchKey === activeTab ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                        <span className="text-[#FACC15]">បានចម្លងទាំងអស់</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>ចម្លងទាំងអស់</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenBatchUnlock(activeTab)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#C8C0C5] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
                    <span>ផ្ទាំង Smart Import</span>
                  </button>
                </div>
              </div>

              {/* Active Tab Summary Line */}
              <div className="flex items-center justify-between gap-4 text-xs text-[#9A9297] pb-1">
                <span>
                  {activePackMeta.titleKm} · ពិធីការ VLESS / XHTTP / TLS
                </span>
                <span className="tabular-nums">{visibleServers.length} ម៉ាស៊ីនមេ</span>
              </div>

              {/* Server Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleServers.map((server) => (
                  <ServerCard
                    key={server.id}
                    server={server}
                    onNotify={showToast}
                    onOpenQr={handleOpenQr}
                  />
                ))}
              </div>
            </section>

            {/* Concise 3-Step Khmer Connection Guide */}
            <section id="guide" className="pt-14 border-t border-white/[0.07]">
              <div className="mb-8 max-w-2xl">
                <p className="text-xs font-medium text-[#EAB308] mb-1.5">ការណែនាំរហ័ស</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F2EE] tracking-tight text-balance">
                  របៀបភ្ជាប់ប្រើប្រាស់ក្នុង ៣ ជំហាន
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  <div className="flex items-center gap-2 text-[#FACC15] text-sm font-semibold tabular-nums">
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>01. ដំឡើងកម្មវិធី VPN</span>
                  </div>
                  <p className="text-sm text-[#B0A8AE] leading-relaxed">
                    ទាញយកកម្មវិធី Happ ឬ V2box ពី Google Play ឬ App Store នៅផ្នែកខាងក្រោមនៃទំព័រនេះ។
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  <div className="flex items-center gap-2 text-[#F87171] text-sm font-semibold tabular-nums">
                    <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>02. ជ្រើសរើសប្រព័ន្ធស៊ីម</span>
                  </div>
                  <p className="text-sm text-[#B0A8AE] leading-relaxed">
                    ជ្រើសរើសផ្ទាំង Metfone ឬ Cellcard តាមស៊ីមទូរស័ព្ទរបស់អ្នក ហើយចុចប៊ូតុង Happ ឬ V2box លើម៉ាស៊ីនមេ ឬចុច Import All។
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  <div className="flex items-center gap-2 text-[#FACC15] text-sm font-semibold tabular-nums">
                    <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>03. ចុចភ្ជាប់ដើម្បីប្រើប្រាស់</span>
                  </div>
                  <p className="text-sm text-[#B0A8AE] leading-relaxed">
                    កម្មវិធីនឹងនាំចូលម៉ាស៊ីនមេដោយស្វ័យប្រវត្តិ។ ប្រសិនបើ Happ មិននាំចូលភ្លាមៗ សូមចុចសញ្ញាបូក (+) រួចជ្រើស Paste from Clipboard។
                  </p>
                </div>
              </div>
            </section>

            {/* App Download Links Section */}
            <AppDownloads />
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mt-16 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E868C]">
          <div className="flex items-center gap-2">
            <BrandMark className="w-5 h-5" />
            <span className="text-[#C8C0C5] font-medium">AnajakVIP VPN Portal</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()}</span>
          </div>

          <div className="flex items-center gap-5">
            <a href="#servers" onClick={handleBackHome} className="hover:text-[#F5F2EE] transition-colors">
              ម៉ាស៊ីនមេ
            </a>
            <a href="#apps" className="hover:text-[#F5F2EE] transition-colors">
              ទាញយកកម្មវិធី
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="hover:text-[#FACC15] transition-colors cursor-pointer"
            >
              បង្កើតលីង Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Toast */}
      <AdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        onPreviewUnlock={(payload) => {
          setUnlockPayload(payload);
          setUnlockIsPreview(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNotify={showToast}
      />

      <QrModal
        data={qrData}
        onClose={() => setQrData(null)}
        onNotify={showToast}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
