import { ResultPreview } from "@components/result-preview";
import { ThreatStream } from "@components/threat-stream";
import { ScanForm } from "@components/scan-form";
import { messages, type Lang } from "@lib/i18n";

export const Home: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = messages[lang].home;
  return (
    <div className="px-6 pb-24">
      <section className="mx-auto flex max-w-3xl flex-col items-center justify-center pb-16 pt-12 sm:min-h-[88vh] sm:pb-8 sm:pt-28">
        <h1 className="bg-gradient-to-t from-zinc-100/50 to-white text-balance bg-clip-text py-4 text-center text-4xl font-bold leading-tight tracking-tight text-transparent sm:text-6xl sm:leading-tight">
          {t.title}
        </h1>
        <p className="mt-4 max-w-xl text-balance text-center text-lg leading-8 text-zinc-400">
          {t.lead}
        </p>
        <div className="mt-10 w-full max-w-xl">
          <ScanForm lang={lang} />
        </div>
      </section>

      <ThreatStream lang={lang} />

      <ResultPreview lang={lang} />

      <section className="mx-auto max-w-5xl border-t border-zinc-500/10 py-20">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-100">{t.factsTitle}</h2>
        <dl className="mt-10 grid gap-10 sm:grid-cols-3">
          {t.facts.map(({ title, body }) => (
            <div key={title}>
              <dt className="font-semibold text-zinc-100">{title}</dt>
              <dd className="mt-2 leading-7 text-zinc-400">{body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
