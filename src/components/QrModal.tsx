import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { AlertTriangle, Check, Copy, QrCode, X } from 'lucide-react';
import { copyToClipboard } from '../utils/vpn';

export interface QrModalData {
  title: string;
  subtitle?: string;
  value: string;
}

interface QrModalProps {
  data: QrModalData | null;
  onClose: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const MAX_QR_BYTES = 2200;

export function QrModal({ data, onClose, onNotify }: QrModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!data) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [data, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [data?.value]);

  const byteLength = data ? new TextEncoder().encode(data.value).length : 0;
  const tooLargeForQr = byteLength > MAX_QR_BYTES;

  const handleCopy = async () => {
    if (!data) return;
    const ok = await copyToClipboard(data.value);
    if (ok) {
      setCopied(true);
      onNotify('បានចម្លងកូដទៅកាន់ Clipboard រួចរាល់', 'success');
      setTimeout(() => setCopied(false), 2000);
    } else {
      onNotify('មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ សូមជ្រើសរើសហើយចម្លងដោយដៃ', 'error');
    }
  };

  return (
    <AnimatePresence>
      {data && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#131016] border border-white/12 p-6 shadow-2xl shadow-black/80"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#EAB308] mb-1">
                  <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>ស្កេន QR Code ដោយ Happ ឬ V2box</span>
                </div>
                <h3 id="qr-modal-title" className="text-lg font-semibold text-[#F5F2EE] truncate">
                  {data.title}
                </h3>
                {data.subtitle && (
                  <p className="text-xs text-[#A19A9E] mt-0.5 truncate">{data.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="បិទផ្ទាំង QR"
                className="p-2 rounded-lg text-[#A19A9E] hover:text-white hover:bg-white/8 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center py-5">
              {tooLargeForQr ? (
                <div className="w-full rounded-xl bg-[#1B1519] border border-[#DC2626]/30 p-5 text-center space-y-2.5">
                  <AlertTriangle className="w-8 h-8 text-[#EAB308] mx-auto" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#F5F2EE]">
                    ទំហំកូដធំពេកសម្រាប់ QR Code តែមួយ
                  </p>
                  <p className="text-xs text-[#A19A9E] leading-relaxed">
                    កូដនេះមានទំហំ <span className="font-mono tabular-nums">{byteLength}</span> bytes។
                    សូមប្រើប៊ូតុងចម្លងខាងក្រោម ឬបើកផ្ទាំង Import ស្វ័យប្រវត្តិជំនួសវិញ។
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-white shadow-lg">
                  <QRCodeSVG
                    value={data.value}
                    size={224}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#09080A"
                  />
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-white/8 flex items-center justify-between gap-3">
              <p className="text-xs text-[#A19A9E] truncate font-mono tabular-nums">
                {data.value.slice(0, 42)}
                {data.value.length > 42 ? '…' : ''}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>បានចម្លង</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>ចម្លងកូដ</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
