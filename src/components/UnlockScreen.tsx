import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  KeyRound,
  Lock,
  QrCode,
  Shield,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  UnlockPayload,
  copyToClipboard,
  detectConfigFormat,
  isOneTimeTokenConsumed,
  markOneTimeTokenConsumed,
  triggerHappImport,
  triggerV2boxImport,
} from '../utils/vpn';
import { AppDownloads } from './AppDownloads';

interface UnlockScreenProps {
  payload: UnlockPayload;
  isPreview?: boolean;
  onBackHome: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
  onOpenQr: (title: string, subtitle: string, value: string) => void;
}

function formatExpiryKhmer(expiresAt: number): string {
  try {
    return new Intl.DateTimeFormat('km-KH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(expiresAt));
  } catch {
    return new Date(expiresAt).toLocaleString();
  }
}

export function UnlockScreen({
  payload,
  isPreview = false,
  onBackHome,
  onNotify,
  onOpenQr,
}: UnlockScreenProps) {
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [consumed, setConsumed] = useState<boolean>(() =>
    payload.oneTime && !isPreview ? isOneTimeTokenConsumed(payload.tokenId) : false
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setConsumed(payload.oneTime && !isPreview ? isOneTimeTokenConsumed(payload.tokenId) : false);
    setNow(Date.now());
  }, [payload, isPreview]);

  const isExpired = Boolean(payload.expiresAt && now > payload.expiresAt);
  const isBlocked = isExpired || consumed;
  const formatInfo = useMemo(() => detectConfigFormat(payload.url), [payload.url]);

  const consumeIfOneTime = () => {
    if (payload.oneTime && payload.tokenId && !isPreview) {
      markOneTimeTokenConsumed(payload.tokenId);
      setConsumed(true);
    }
  };

  const handleImportHapp = async () => {
    if (isBlocked) return;
    await triggerHappImport(payload.url);
    consumeIfOneTime();
    onNotify(
      'បានចម្លងកូដទៅ Clipboard និងបើកកម្មវិធី Happ ស្វ័យប្រវត្តិរួចរាល់',
      'success'
    );
  };

  const handleImportV2box = async () => {
    if (isBlocked) return;
    const subName = payload.note?.trim() ? `AnajakVIP-${payload.note.trim()}` : 'AnajakVIP';
    await triggerV2boxImport(payload.url, subName);
    consumeIfOneTime();
    onNotify('កំពុងនាំចូលការកំណត់ទៅកាន់កម្មវិធី V2box ស្វ័យប្រវត្តិ', 'success');
  };

  const handleCopyFallback = async () => {
    if (isBlocked) return;
    const ok = await copyToClipboard(payload.url.trim());
    if (ok) {
      setCopied(true);
      consumeIfOneTime();
      onNotify('បានចម្លងកូដភ្ជាប់ VPN រួចរាល់ — អាចបិទភ្ជាប់ក្នុង Happ ឬ V2box បានភ្លាមៗ', 'success');
      setTimeout(() => setCopied(false), 2000);
    } else {
      onNotify('មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ សូមបើកមើលកូដខាងក្រោមដើម្បីចម្លងដោយដៃ', 'error');
    }
  };

  const handleOpenQr = () => {
    if (isBlocked) return;
    onOpenQr(
      payload.note?.trim() || 'AnajakVIP VPN Config',
      formatInfo.labelKm,
      payload.url.trim()
    );
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm text-[#B8B0B5] hover:text-[#F5F2EE] transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>ត្រឡប់ទៅទំព័រដើម</span>
        </button>

        {isPreview && (
          <span className="text-xs text-[#FACC15]">
            កំពុងសាកល្បងមើលផ្ទាំងអតិថិជន (Preview Mode)
          </span>
        )}
      </div>

      <section className="max-w-2xl mx-auto rounded-2xl bg-[#121014] border border-white/[0.1] p-6 sm:p-8 shadow-2xl shadow-black/50">
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              isBlocked
                ? 'bg-[#DC2626]/15 text-[#F87171]'
                : 'bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-[#FEF3C7]'
            }`}
            aria-hidden="true"
          >
            {isBlocked ? <Lock className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[#EAB308]">
              AnajakVIP Smart Auto-Import
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F2EE] tracking-tight mt-1 text-balance leading-snug">
              {payload.note?.trim() || 'កញ្ចប់ភ្ជាប់ AnajakVIP VPN'}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A19A9E] mt-2">
              <span>{formatInfo.labelKm}</span>
              {payload.oneTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#FACC15]">លីងប្រើបានតែម្ដង (One-Time)</span>
                </>
              )}
              {payload.expiresAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>ផុតកំណត់៖ {formatExpiryKhmer(payload.expiresAt)}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {isBlocked ? (
          <div className="mt-7 rounded-xl bg-[#1B1215] border border-[#DC2626]/35 p-6 text-center space-y-3">
            <AlertTriangle className="w-9 h-9 text-[#EF4444] mx-auto" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#F5F2EE]">
              {isExpired ? 'លីងនេះបានផុតកំណត់ហើយ' : 'លីងប្រើបានតែម្ដងនេះត្រូវបានប្រើរួចហើយ'}
            </h2>
            <p className="text-sm text-[#B3ACB0] max-w-md mx-auto leading-relaxed">
              {isExpired
                ? 'រយៈពេលសុពលភាពនៃលីងភ្ជាប់នេះបានបញ្ចប់។ សូមទាក់ទងអ្នកគ្រប់គ្រង AnajakVIP ដើម្បីទទួលបានលីងថ្មី។'
                : 'លីងនេះត្រូវបានបើក និងនាំចូលរួចរាល់នៅលើឧបករណ៍នេះ។ សូមបើកកម្មវិធី Happ ឬ V2box របស់អ្នក ឬទាក់ទងអ្នកគ្រប់គ្រងដើម្បីស្នើសុំលីងថ្មី។'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F2EE] transition-colors cursor-pointer"
              >
                <span>មើលម៉ាស៊ីនមេសាធារណៈ</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-[#B8B0B5] leading-relaxed">
              ជ្រើសរើសកម្មវិធី VPN ដែលអ្នកបានដំឡើងខាងក្រោម ដើម្បីនាំចូលការកំណត់ដោយស្វ័យប្រវត្តិដោយមិនបាច់វាយបញ្ចូលដោយដៃ។
            </p>

            <div className="mt-6 space-y-3">
              {/* Button 1: Import to Happ */}
              <button
                type="button"
                onClick={handleImportHapp}
                className="w-full flex items-center justify-between gap-4 min-h-[56px] px-5 py-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.99] text-white transition-all duration-150 cursor-pointer"
              >
                <span className="flex items-center gap-3 text-left min-w-0">
                  <Zap className="w-5 h-5 text-[#FEF08A] shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm sm:text-base font-semibold leading-snug">
                      ភ្ជាប់ទៅកាន់ Happ ស្វ័យប្រវត្តិ
                    </span>
                    <span className="block text-xs text-white/80">
                      Import to Happ · ចម្លងទៅ Clipboard និងបើក Happ ភ្លាមៗ
                    </span>
                  </span>
                </span>
                <ShieldCheck className="w-5 h-5 text-white/80 shrink-0" aria-hidden="true" />
              </button>

              {/* Button 2: Import to V2box */}
              <button
                type="button"
                onClick={handleImportV2box}
                className="w-full flex items-center justify-between gap-4 min-h-[56px] px-5 py-3.5 rounded-xl bg-[#EAB308]/14 hover:bg-[#EAB308]/22 border border-[#EAB308]/40 active:scale-[0.99] text-[#FEF08A] transition-all duration-150 cursor-pointer"
              >
                <span className="flex items-center gap-3 text-left min-w-0">
                  <Shield className="w-5 h-5 text-[#FACC15] shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm sm:text-base font-semibold leading-snug">
                      ភ្ជាប់ទៅកាន់ V2box ស្វ័យប្រវត្តិ
                    </span>
                    <span className="block text-xs text-[#FDE68A]/75">
                      Import to V2box · បញ្ចូល Subscription ឈ្មោះ AnajakVIP
                    </span>
                  </span>
                </span>
                <ShieldCheck className="w-5 h-5 text-[#FACC15]/80 shrink-0" aria-hidden="true" />
              </button>

              {/* Button 3: 1-Click Copy Fallback + QR Code Modal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopyFallback}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 active:scale-[0.99] text-sm font-medium text-[#F5F2EE] transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
                      <span className="text-[#FACC15]">បានចម្លងកូដរួចរាល់</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>ចម្លងកូដ (Copy Fallback)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenQr}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 active:scale-[0.99] text-sm font-medium text-[#F5F2EE] transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
                  <span>បង្ហាញ QR Code</span>
                </button>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={() => setShowRaw((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs text-[#9A9297] hover:text-[#F5F2EE] transition-colors cursor-pointer"
              >
                {showRaw ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{showRaw ? 'លាក់កូដដើម' : 'មើលកូដដើម (Raw Payload)'}</span>
              </button>

              {showRaw && (
                <pre className="mt-3 p-3.5 rounded-lg bg-[#09080A] border border-white/[0.08] text-xs font-mono text-[#C8C0C5] overflow-x-auto whitespace-pre-wrap break-all max-h-48">
                  {payload.url}
                </pre>
              )}
            </div>
          </>
        )}
      </section>

      <AppDownloads />
    </div>
  );
}
