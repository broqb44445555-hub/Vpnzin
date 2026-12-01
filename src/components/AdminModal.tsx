import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Link2,
  Lock,
  Settings,
  X,
} from 'lucide-react';
import { PRELOADED_SERVERS } from '../data/servers';
import {
  DEFAULT_ADMIN_PIN,
  UnlockPayload,
  buildShareableUnlockUrl,
  copyToClipboard,
  detectConfigFormat,
  generateTokenId,
  getStoredAdminPin,
  joinServersRaw,
  setStoredAdminPin,
} from '../utils/vpn';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPreviewUnlock: (payload: UnlockPayload) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

type AdminTab = 'generator' | 'security';
type ExpiryOption = 'none' | '1h' | '24h' | '7d' | '30d';

const MAX_QR_BYTES = 2200;

export function AdminModal({
  isOpen,
  onClose,
  onPreviewUnlock,
  onNotify,
}: AdminModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('generator');

  // Link generator fields — NO strict http:// or https:// validation
  const [subscriptionInput, setSubscriptionInput] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [expiryOption, setExpiryOption] = useState<ExpiryOption>('none');
  const [oneTime, setOneTime] = useState(false);
  const [generatorError, setGeneratorError] = useState('');

  // Generated result state
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [generatedPayload, setGeneratedPayload] = useState<UnlockPayload | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // PIN change fields
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinChangeMessage, setPinChangeMessage] = useState<{
    tone: 'error' | 'success';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const detectedFormat = useMemo(() => {
    if (!subscriptionInput.trim()) return null;
    return detectConfigFormat(subscriptionInput);
  }, [subscriptionInput]);

  const generatedByteLen = useMemo(
    () => (generatedUrl ? new TextEncoder().encode(generatedUrl).length : 0),
    [generatedUrl]
  );

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const expectedPin = getStoredAdminPin();
    if (pinInput.trim() === expectedPin) {
      setUnlocked(true);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('លេខសម្ងាត់ PIN មិនត្រឹមត្រូវទេ សូមព្យាយាមម្ដងទៀត');
    }
  };

  const handleFillPreset = (preset: 'metfone' | 'cellcard' | 'all') => {
    const selected =
      preset === 'all'
        ? PRELOADED_SERVERS
        : PRELOADED_SERVERS.filter((s) => s.carrier === preset);
    setSubscriptionInput(joinServersRaw(selected));
    if (!customerNote.trim()) {
      setCustomerNote(
        preset === 'metfone'
          ? 'កញ្ចប់ Metfone ទាំង 4 ម៉ាស៊ីនមេ'
          : preset === 'cellcard'
            ? 'កញ្ចប់ Cellcard ទាំង 4 ម៉ាស៊ីនមេ'
            : 'កញ្ចប់ម៉ាស៊ីនមេទាំងអស់ (Metfone + Cellcard)'
      );
    }
    setGeneratorError('');
  };

  const handleGenerateLink = (e: FormEvent) => {
    e.preventDefault();
    // Accept ANY non-empty string: happ://, vless://, vmess://, trojan://, http(s)://, multi-line, or raw Happ encrypted string
    if (subscriptionInput.trim().length === 0) {
      setGeneratorError('សូមបញ្ចូលកូដ ឬលីង V2Ray Subscription យ៉ាងហោចណាស់ ១ តួអក្សរ');
      return;
    }

    setGeneratorError('');

    let expiresAt: number | null = null;
    const now = Date.now();
    if (expiryOption === '1h') expiresAt = now + 60 * 60 * 1000;
    else if (expiryOption === '24h') expiresAt = now + 24 * 60 * 60 * 1000;
    else if (expiryOption === '7d') expiresAt = now + 7 * 24 * 60 * 60 * 1000;
    else if (expiryOption === '30d') expiresAt = now + 30 * 24 * 60 * 60 * 1000;

    const payload: UnlockPayload = {
      url: subscriptionInput.trim(),
      note: customerNote.trim() || undefined,
      expiresAt,
      oneTime,
      tokenId: oneTime ? generateTokenId() : undefined,
      createdAt: now,
    };

    const shareUrl = buildShareableUnlockUrl(payload);
    setGeneratedPayload(payload);
    setGeneratedUrl(shareUrl);
    setCopiedLink(false);
    onNotify('បានបង្កើតលីងចែកចាយអតិថិជនដោយជោគជ័យ', 'success');
  };

  const handleCopyGeneratedLink = async () => {
    if (!generatedUrl) return;
    const ok = await copyToClipboard(generatedUrl);
    if (ok) {
      setCopiedLink(true);
      onNotify('បានចម្លងលីងចែកចាយទៅកាន់ Clipboard រួចរាល់', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      onNotify('មិនអាចចម្លងលីងបានទេ សូមជ្រើសរើសហើយចម្លងដោយដៃ', 'error');
    }
  };

  const handlePinUpdate = (e: FormEvent) => {
    e.preventDefault();
    const expected = getStoredAdminPin();
    if (currentPin.trim() !== expected) {
      setPinChangeMessage({ tone: 'error', text: 'លេខសម្ងាត់ PIN បច្ចុប្បន្នមិនត្រឹមត្រូវទេ' });
      return;
    }
    if (newPin.trim().length < 4) {
      setPinChangeMessage({
        tone: 'error',
        text: 'លេខសម្ងាត់ PIN ថ្មីត្រូវមានយ៉ាងតិច ៤ ខ្ទង់',
      });
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinChangeMessage({ tone: 'error', text: 'ការបញ្ជាក់លេខសម្ងាត់ PIN ថ្មីមិនដូចគ្នាទេ' });
      return;
    }

    setStoredAdminPin(newPin.trim());
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinChangeMessage({ tone: 'success', text: 'បានប្តូរលេខសម្ងាត់ PIN ថ្មីដោយជោគជ័យ' });
    onNotify('បានរក្សាទុកលេខសម្ងាត់ Admin PIN ថ្មីរួចរាល់', 'success');
  };

  const handleResetPin = () => {
    setStoredAdminPin(DEFAULT_ADMIN_PIN);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinChangeMessage({
      tone: 'success',
      text: `បានកំណត់លេខសម្ងាត់ PIN ត្រឡប់ទៅលំនាំដើម (${DEFAULT_ADMIN_PIN})`,
    });
    onNotify(`បានកំណត់ Admin PIN ត្រឡប់ទៅ ${DEFAULT_ADMIN_PIN}`, 'info');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl my-auto rounded-2xl bg-[#121014] border border-white/12 shadow-2xl shadow-black/80 overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg bg-[#DC2626]/15 text-[#F87171] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {unlocked ? <KeyRound className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <h2 id="admin-modal-title" className="text-base font-bold text-[#F5F2EE] truncate">
                    ផ្ទាំងគ្រប់គ្រង Sopheak VPN Admin
                  </h2>
                  <p className="text-xs text-[#9A9297] truncate">
                    {unlocked
                      ? 'បង្កើតលីងចែកចាយអតិថិជន និងគ្រប់គ្រងសុវត្ថិភាព'
                      : 'សូមបញ្ចូលលេខសម្ងាត់ PIN ដើម្បីចូលប្រើប្រាស់'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="បិទផ្ទាំង Admin"
                className="p-2 rounded-lg text-[#9A9297] hover:text-white hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[82vh] overflow-y-auto">
              {!unlocked ? (
                <form onSubmit={handlePinSubmit} className="max-w-sm mx-auto py-4 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-pin-input"
                      className="block text-sm font-medium text-[#E6E1DF] mb-2"
                    >
                      លេខសម្ងាត់ PIN (លំនាំដើម៖ <span className="font-mono text-[#FACC15]">1234</span>)
                    </label>
                    <input
                      id="admin-pin-input"
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        setPinError('');
                      }}
                      placeholder="បញ្ចូល PIN..."
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-base font-mono tracking-widest text-[#F5F2EE] placeholder:text-[#6E676C] placeholder:tracking-normal placeholder:font-sans"
                    />
                  </div>

                  {pinError && (
                    <div className="flex items-center gap-2 text-xs text-[#F87171]">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{pinError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    ដោះសោផ្ទាំងគ្រប់គ្រង
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* Admin Sub-tabs */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#09080A] border border-white/[0.07]">
                      <button
                        type="button"
                        onClick={() => setActiveTab('generator')}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          activeTab === 'generator'
                            ? 'bg-[#DC2626] text-white'
                            : 'text-[#A19A9E] hover:text-[#F5F2EE]'
                        }`}
                      >
                        <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>បង្កើតលីងអតិថិជន</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('security')}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          activeTab === 'security'
                            ? 'bg-[#DC2626] text-white'
                            : 'text-[#A19A9E] hover:text-[#F5F2EE]'
                        }`}
                      >
                        <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>ប្តូរលេខសម្ងាត់ PIN</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setUnlocked(false)}
                      className="text-xs text-[#9A9297] hover:text-[#F87171] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      ចាក់សោ Admin វិញ
                    </button>
                  </div>

                  {activeTab === 'generator' ? (
                    <div className="space-y-6">
                      <form onSubmit={handleGenerateLink} noValidate className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                            <label
                              htmlFor="v2ray-sub-input"
                              className="text-sm font-semibold text-[#F5F2EE]"
                            >
                              លីង V2Ray Subscription URL
                            </label>
                            {detectedFormat && (
                              <span className="text-xs text-[#FACC15]">
                                {detectedFormat.labelKm}
                              </span>
                            )}
                          </div>

                          <textarea
                            id="v2ray-sub-input"
                            rows={4}
                            value={subscriptionInput}
                            onChange={(e) => {
                              setSubscriptionInput(e.target.value);
                              setGeneratorError('');
                            }}
                            placeholder="បិទភ្ជាប់ happ://..., vless://..., vmess://..., trojan://..., https://..., កូដច្រើនបន្ទាត់ ឬកូដអ៊ិនគ្រីប Happ (ឧ. 0ORU1ncvx...)"
                            className="w-full px-3.5 py-3 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-xs sm:text-sm font-mono text-[#F5F2EE] placeholder:text-[#6E676C] placeholder:font-sans leading-relaxed resize-y"
                          />

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-[#8E868C]">ដាក់រហ័ស៖</span>
                            <button
                              type="button"
                              onClick={() => handleFillPreset('metfone')}
                              className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] text-[#E6E1DF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Metfone (4)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFillPreset('cellcard')}
                              className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] text-[#E6E1DF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Cellcard (4)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFillPreset('all')}
                              className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] text-[#E6E1DF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              ទាំងអស់ (8)
                            </button>
                            {subscriptionInput && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSubscriptionInput('');
                                  setGeneratedUrl('');
                                  setGeneratedPayload(null);
                                }}
                                className="px-2.5 py-1 rounded-md text-[#F87171] hover:bg-[#DC2626]/10 transition-colors whitespace-nowrap cursor-pointer"
                              >
                                សម្អាត
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="customer-note-input"
                              className="block text-sm font-medium text-[#E6E1DF] mb-1.5"
                            >
                              ឈ្មោះអតិថិជន / កំណត់ចំណាំ
                            </label>
                            <input
                              id="customer-note-input"
                              type="text"
                              value={customerNote}
                              onChange={(e) => setCustomerNote(e.target.value)}
                              placeholder="ឧ. លោក សុភា — VIP 30 ថ្ងៃ (Metfone)"
                              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-sm text-[#F5F2EE] placeholder:text-[#6E676C]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="expiry-select"
                              className="block text-sm font-medium text-[#E6E1DF] mb-1.5"
                            >
                              កំណត់ផុតកំណត់លីង
                            </label>
                            <select
                              id="expiry-select"
                              value={expiryOption}
                              onChange={(e) => setExpiryOption(e.target.value as ExpiryOption)}
                              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-sm text-[#F5F2EE]"
                            >
                              <option value="none">គ្មានកំណត់ (No Expiry)</option>
                              <option value="1h">១ ម៉ោង (1 Hour)</option>
                              <option value="24h">២៤ ម៉ោង (24 Hours)</option>
                              <option value="7d">៧ ថ្ងៃ (7 Days)</option>
                              <option value="30d">៣០ ថ្ងៃ (30 Days)</option>
                            </select>
                          </div>
                        </div>

                        <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#09080A] border border-white/[0.08] cursor-pointer">
                          <div>
                            <span className="block text-sm font-medium text-[#F5F2EE]">
                              លីងប្រើបានតែម្ដង (One-Time Flag)
                            </span>
                            <span className="block text-xs text-[#8E868C] mt-0.5">
                              ចាក់សោលីងដោយស្វ័យប្រវត្តិ បន្ទាប់ពីអតិថិជនចុចភ្ជាប់ ឬចម្លងរួចនៅលើឧបករណ៍នោះ
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={oneTime}
                            onChange={(e) => setOneTime(e.target.checked)}
                            className="w-5 h-5 accent-[#DC2626] shrink-0 cursor-pointer"
                          />
                        </label>

                        {generatorError && (
                          <div className="flex items-center gap-2 text-xs text-[#F87171]">
                            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{generatorError}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          បង្កើតលីងចែកចាយ (?unlock=...)
                        </button>
                      </form>

                      {/* Generated Output */}
                      {generatedUrl && generatedPayload && (
                        <div className="pt-6 border-t border-white/[0.08] space-y-5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold text-[#FACC15]">
                              លីងចែកចាយរួចរាល់សម្រាប់ផ្ញើជូនអតិថិជន
                            </h3>
                            <span className="text-xs text-[#8E868C] font-mono tabular-nums">
                              {generatedByteLen} bytes
                            </span>
                          </div>

                          <div className="p-3.5 rounded-xl bg-[#09080A] border border-white/10 font-mono text-xs text-[#D6CFD3] break-all max-h-28 overflow-y-auto select-all">
                            {generatedUrl}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={handleCopyGeneratedLink}
                              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#EAB308]/16 hover:bg-[#EAB308]/25 border border-[#EAB308]/40 text-[#FEF08A] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {copiedLink ? (
                                <>
                                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>បានចម្លងលីងរួចរាល់</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>ចម្លងលីង (Copy Link)</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onPreviewUnlock(generatedPayload);
                                onClose();
                              }}
                              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[#F5F2EE] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>សាកល្បងបើកផ្ទាំងអតិថិជន</span>
                            </button>
                          </div>

                          <div className="flex flex-col items-center pt-2">
                            {generatedByteLen > MAX_QR_BYTES ? (
                              <div className="w-full p-4 rounded-xl bg-[#1A1316] border border-[#DC2626]/30 text-center text-xs text-[#C8C0C5] space-y-1.5">
                                <AlertTriangle
                                  className="w-5 h-5 text-[#EAB308] mx-auto"
                                  aria-hidden="true"
                                />
                                <p>
                                  លីងនេះមានទំហំធំពេកសម្រាប់ QR Code ({generatedByteLen} bytes)។
                                  សូមចម្លងលីងផ្ញើផ្ទាល់តាម Telegram ឬ Messenger។
                                </p>
                              </div>
                            ) : (
                              <>
                                <div className="p-3.5 rounded-xl bg-white">
                                  <QRCodeSVG
                                    value={generatedUrl}
                                    size={184}
                                    level="L"
                                    bgColor="#FFFFFF"
                                    fgColor="#09080A"
                                  />
                                </div>
                                <p className="text-xs text-[#9A9297] mt-2.5">
                                  QR Code សម្រាប់អតិថិជនស្កេនបើកផ្ទាំងភ្ជាប់ស្វ័យប្រវត្តិ
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handlePinUpdate} className="space-y-4 max-w-md">
                      <div>
                        <label
                          htmlFor="current-pin-input"
                          className="block text-sm font-medium text-[#E6E1DF] mb-1.5"
                        >
                          លេខសម្ងាត់ PIN បច្ចុប្បន្ន
                        </label>
                        <input
                          id="current-pin-input"
                          type="password"
                          inputMode="numeric"
                          value={currentPin}
                          onChange={(e) => {
                            setCurrentPin(e.target.value);
                            setPinChangeMessage(null);
                          }}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-sm font-mono text-[#F5F2EE]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-pin-input"
                          className="block text-sm font-medium text-[#E6E1DF] mb-1.5"
                        >
                          លេខសម្ងាត់ PIN ថ្មី (យ៉ាងតិច ៤ ខ្ទង់)
                        </label>
                        <input
                          id="new-pin-input"
                          type="password"
                          inputMode="numeric"
                          value={newPin}
                          onChange={(e) => {
                            setNewPin(e.target.value);
                            setPinChangeMessage(null);
                          }}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-sm font-mono text-[#F5F2EE]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="confirm-pin-input"
                          className="block text-sm font-medium text-[#E6E1DF] mb-1.5"
                        >
                          បញ្ជាក់លេខសម្ងាត់ PIN ថ្មី
                        </label>
                        <input
                          id="confirm-pin-input"
                          type="password"
                          inputMode="numeric"
                          value={confirmPin}
                          onChange={(e) => {
                            setConfirmPin(e.target.value);
                            setPinChangeMessage(null);
                          }}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09080A] border border-white/12 focus:border-[#EAB308] text-sm font-mono text-[#F5F2EE]"
                        />
                      </div>

                      {pinChangeMessage && (
                        <p
                          className={`text-xs ${
                            pinChangeMessage.tone === 'error'
                              ? 'text-[#F87171]'
                              : 'text-[#FACC15]'
                          }`}
                        >
                          {pinChangeMessage.text}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="submit"
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          រក្សាទុក PIN ថ្មី
                        </button>
                        <button
                          type="button"
                          onClick={handleResetPin}
                          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[#C8C0C5] text-sm transition-colors whitespace-nowrap cursor-pointer"
                        >
                          កំណត់ទៅលំនាំដើម (1234)
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
