import { useState } from 'react';
import { Check, Copy, QrCode, Shield, Zap } from 'lucide-react';
import { VpnServer } from '../data/servers';
import { copyToClipboard, triggerHappImport, triggerV2boxImport } from '../utils/vpn';

interface ServerCardProps {
  server: VpnServer;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
  onOpenQr: (title: string, subtitle: string, value: string) => void;
}

export function ServerCard({ server, onNotify, onOpenQr }: ServerCardProps) {
  const [copied, setCopied] = useState(false);

  const handleHapp = async () => {
    await triggerHappImport(server.vlessUrl);
    onNotify(
      `បានចម្លង និងបើកកម្មវិធី Happ សម្រាប់ ${server.name} (${server.carrierLabelEn})`,
      'success'
    );
  };

  const handleV2box = async () => {
    const profileName = `Sopheak VPN - ${server.carrierLabelEn} ${server.countryEn}`;
    await triggerV2boxImport(server.vlessUrl, profileName);
    onNotify(
      `កំពុងនាំចូល ${server.name} (${server.carrierLabelEn}) ទៅកាន់កម្មវិធី V2box`,
      'success'
    );
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(server.vlessUrl);
    if (ok) {
      setCopied(true);
      onNotify(`បានចម្លងកូដ VLESS — ${server.name} (${server.carrierLabelEn})`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } else {
      onNotify('មិនអាចចម្លងកូដបានទេ សូមព្យាយាមម្ដងទៀត', 'error');
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-xl bg-[#121014] border border-white/[0.08] hover:border-[#EAB308]/35 transition-colors duration-200 p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="text-2xl leading-none select-none shrink-0"
              role="img"
              aria-label={server.countryEn}
            >
              {server.flag}
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-[#F5F2EE] truncate leading-snug">
                {server.name}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A19A9E] mt-0.5">
                <span
                  className={
                    server.carrier === 'metfone'
                      ? 'text-[#F87171] font-medium'
                      : 'text-[#FACC15] font-medium'
                  }
                >
                  {server.carrierLabelEn}
                </span>
                <span aria-hidden="true">·</span>
                <span>{server.protocol}</span>
                <span aria-hidden="true">·</span>
                <span>{server.transport}</span>
                <span aria-hidden="true">·</span>
                <span>{server.security}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenQr(
                `${server.flag} ${server.name}`,
                `${server.carrierLabelEn} · ${server.protocol} / ${server.transport}`,
                server.vlessUrl
              )
            }
            aria-label={`បង្ហាញ QR Code សម្រាប់ ${server.name}`}
            title="បង្ហាញ QR Code"
            className="p-2 rounded-lg text-[#9A9297] hover:text-[#FACC15] hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3 text-xs text-[#8E868C] font-mono tabular-nums">
          <span className="truncate" title={server.sni}>
            {server.sni}
          </span>
          <span className="shrink-0 text-[#B0A8AE]">:{server.port}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleHapp}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Happ</span>
        </button>

        <button
          type="button"
          onClick={handleV2box}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg bg-[#EAB308]/14 hover:bg-[#EAB308]/24 border border-[#EAB308]/35 active:scale-[0.98] text-[#FDE047] text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>V2box</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 active:scale-[0.98] text-[#E6E1DF] text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
              <span className="text-[#FACC15]">បានចម្លង</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
