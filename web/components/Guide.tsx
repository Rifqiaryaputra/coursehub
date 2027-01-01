import type { Dictionary } from '@/lib/i18n';

type Props = {
  t: Dictionary;
};

export default function Guide({ t }: Props) {
  return (
    <section aria-labelledby="guide-title" className="mt-16 mb-2 max-w-4xl mx-auto">
      <header className="text-center max-w-2xl mx-auto">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-matcha-300">
          {t.guideEyebrow}
        </p>
        <h2
          id="guide-title"
          className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]"
        >
          {t.guideTitle}
        </h2>
        <p className="mt-3 text-sm text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
          {t.guideSubtitle}
        </p>
      </header>

      <ol className="mt-8 mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {t.guideSteps.map((step, index) => (
          <li
            key={step.title}
            className="relative rounded-2xl bg-white dark:bg-[#161a16] border border-[#e3e8de] dark:border-[#222722] shadow-[0_2px_10px_rgba(20,23,20,0.03)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] p-5"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-matcha-400 text-obsidian-950 text-sm font-extrabold shadow-sm">
              {index + 1}
            </span>
            <h3 className="mt-4 text-base font-extrabold tracking-tight text-[#141714] dark:text-[#f2f4f1]">
              {step.title}
            </h3>
            <p className="mt-2 text-[13px] sm:text-sm text-[#5c635b] dark:text-[#9ca39b] leading-relaxed">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
