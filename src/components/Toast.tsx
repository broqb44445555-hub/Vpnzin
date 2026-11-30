import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  return (
    <div
      className="fixed bottom-5 right-5 z-50 pointer-events-none flex justify-end max-w-[calc(100vw-2.5rem)]"
      aria-live="polite"
      role="status"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-[#18141A] border border-white/15 shadow-2xl shadow-black/70 text-sm text-[#F5F2EE] max-w-md"
          >
            {toast.tone === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
            )}
            {toast.tone === 'info' && (
              <Info className="w-4 h-4 text-[#F87171] shrink-0" aria-hidden="true" />
            )}
            {toast.tone === 'error' && (
              <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0" aria-hidden="true" />
            )}
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="បិទការជូនដំណឹង"
              className="ml-1 p-1 rounded-md text-[#A19A9E] hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
