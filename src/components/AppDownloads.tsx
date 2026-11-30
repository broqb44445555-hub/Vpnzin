import { ArrowUpRight, Smartphone } from 'lucide-react';
import { APP_DOWNLOADS } from '../data/servers';

export function AppDownloads() {
  return (
    <section id="apps" className="pt-14 border-t border-white/[0.07]">
      <div className="mb-7 max-w-2xl">
        <p className="text-xs font-medium text-[#EAB308] mb-1.5">កម្មវិធីតម្រូវការជាមុន</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F2EE] tracking-tight text-balance">
          ទាញយកកម្មវិធី Happ & V2box
        </h2>
        <p className="text-sm sm:text-base text-[#A19A9E] mt-2 leading-relaxed">
          សូមដំឡើងកម្មវិធី Happ ឬ V2box ជាមុនសិន មុនពេលចុចនាំចូលម៉ាស៊ីនមេ ឬបើកលីងភ្ជាប់ស្វ័យប្រវត្តិ។
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {APP_DOWNLOADS.map((app) => {
          const isCrimson = app.accent === 'crimson';
          return (
            <div
              key={app.id}
              className="flex flex-col justify-between rounded-xl bg-[#121014] border border-white/[0.08] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#F5F2EE]">{app.name}</h3>
                    <p
                      className={`text-xs mt-0.5 ${
                        isCrimson ? 'text-[#F87171]' : 'text-[#FACC15]'
                      }`}
                    >
                      {app.subtitleKm}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isCrimson
                        ? 'bg-[#DC2626]/15 text-[#F87171]'
                        : 'bg-[#EAB308]/15 text-[#FACC15]'
                    }`}
                    aria-hidden="true"
                  >
                    <Smartphone className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-sm text-[#B3ACB0] mt-4 leading-relaxed">{app.descriptionKm}</p>
                <p className="text-xs text-[#8E868C] mt-3">{app.recommendedForKm}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={app.androidUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-[#F5F2EE] transition-colors whitespace-nowrap"
                >
                  <span>Android · Google Play</span>
                  <ArrowUpRight className="w-4 h-4 text-[#A19A9E] shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={app.iosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-between gap-2 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isCrimson
                      ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                      : 'bg-[#EAB308]/15 hover:bg-[#EAB308]/25 border border-[#EAB308]/35 text-[#FDE047]'
                  }`}
                >
                  <span>iOS · App Store</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
