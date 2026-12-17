"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckIcon, ClipboardDocumentCheckIcon, ClipboardDocumentIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { readScan, type Scan } from "@lib/api";
import { groupFindings } from "@lib/group";
import { href, messages, type Lang } from "@lib/i18n";
import { CodeBox, CodeLine, Redacted } from "@components/code";
import { ErrorMessage } from "@components/error";
import { Field, SubmitButton } from "@components/field";
import { Title } from "@components/title";

const POLL_MS = 400;
const STEPS = ["waiting", "running", "done"] as const;

type WithLang<T = unknown> = { lang: Lang } & T;

export const ResultPage: React.FC<WithLang> = ({ lang }) => (
  <div className="mx-auto max-w-4xl px-6 pb-24 pt-12 sm:pt-36">
    <Suspense>
      <ResultView lang={lang} />
    </Suspense>
  </div>
);

const ResultView: React.FC<WithLang> = ({ lang }) => {
  const id = useSearchParams().get("id");
  // key: 검사 ID가 바뀌면 이전 결과를 버리고 처음부터 시작한다.
  return id ? <ScanResult key={id} id={id} lang={lang} /> : <LookupForm lang={lang} />;
};

const LookupForm: React.FC<WithLang> = ({ lang }) => {
  const t = messages[lang].lookup;
  const router = useRouter();
  const [id, setId] = useState("");
  return (
    <form
      className="mx-auto flex max-w-xl flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (id.trim()) router.push(`${href(lang, "/result")}?id=${encodeURIComponent(id.trim())}`);
      }}
    >
      <Title>{t.title}</Title>
      <p className="mb-4 text-center leading-7 text-zinc-400">
        {t.lead}
      </p>
      <Field
        id="scan-id"
        label={messages[lang].scanId.label}
        placeholder="8bc19632-6a5a-4ac3-ae34-4ef8905d48b6"
        required
        value={id}
        onChange={(e) => setId(e.target.value)}
      />
      <SubmitButton>{t.submit}</SubmitButton>
    </form>
  );
};

const ScanResult: React.FC<WithLang<{ id: string }>> = ({ id, lang }) => {
  const t = messages[lang].result;
  const [scan, setScan] = useState<Scan | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      try {
        const next = await readScan(id, lang, controller.signal);
        if (controller.signal.aborted) return;
        setScan(next);
        if (next.status === "waiting" || next.status === "running") timer = setTimeout(poll, POLL_MS);
      } catch (e) {
        if (!controller.signal.aborted) setError((e as Error).message);
      }
    };
    poll();

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [id, lang]);

  const failure = error || (scan?.status === "failed" ? (scan.error ?? messages[lang].errors.unknown) : "");

  if (failure) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-8">
        <Title>{scan ? t.failed : t.loadFailed}</Title>
        <ErrorMessage message={failure} />
        <NewScanLink lang={lang} />
      </div>
    );
  }

  if (!scan || scan.status === "waiting" || scan.status === "running") {
    return (
      <div className="flex flex-col items-center gap-10">
        <Title>{t.scanning}</Title>
        <Progress lang={lang} status={scan?.status === "running" ? "running" : "waiting"} />
        <ScanId id={id} lang={lang} />
      </div>
    );
  }

  return <Done scan={scan} lang={lang} />;
};

const Progress: React.FC<WithLang<{ status: (typeof STEPS)[number] }>> = ({ status, lang }) => {
  const now = STEPS.indexOf(status);
  return (
    <ol className="flex flex-wrap justify-center gap-x-8 gap-y-2" aria-live="polite">
      {STEPS.map((step, index) => {
        const passed = index < now || status === "done";
        const current = index === now && !passed;
        return (
          <li
            key={step}
            aria-current={current ? "step" : undefined}
            className={`flex items-center gap-2 ${passed || current ? "text-zinc-100" : "text-zinc-500"}`}
          >
            {passed ? <CheckIcon className="h-5 w-5" aria-hidden="true" /> : null}
            {current ? <Cog6ToothIcon className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" /> : null}
            {messages[lang].result.steps[step]}
          </li>
        );
      })}
    </ol>
  );
};

const Done: React.FC<WithLang<{ scan: Scan }>> = ({ scan, lang }) => {
  const t = messages[lang].result;
  const groups = groupFindings(scan.findings);
  const found = scan.findings.length > 0;
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col items-center gap-8">
        <Title>{found ? t.found(scan.findings.length) : t.none}</Title>
        <Progress lang={lang} status="done" />
        {found ? null : (
          <p className="max-w-xl text-center leading-7 text-zinc-400">
            {t.noneBody}
          </p>
        )}
        <ScanId id={scan.scan_id} lang={lang} />
      </div>

      {found ? (
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100">{t.fixTitle}</h2>
          <ol className="mt-6 grid gap-8 sm:grid-cols-3">
            {scan.fix_steps.map((step, index) => {
              const [name, ...rest] = step.split(": ");
              return (
                <li key={step} className="border-t border-zinc-600 pt-4">
                  <p className="font-semibold text-zinc-100">
                    {index + 1}. {name}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{rest.join(": ")}</p>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {groups.map((group) => (
        <section key={group.rule}>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="break-all font-mono text-xl font-semibold text-zinc-100">{group.rule}</h2>
            <p className="text-zinc-400">{t.count(group.total)}</p>
          </div>
          <p className="mt-2 max-w-3xl leading-7 text-zinc-400">{group.explain}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {group.files.map(({ file, lines }) => (
              <CodeBox key={file} title={file}>
                {lines.map(({ line, count }) => (
                  <CodeLine key={line} number={line}>
                    {Array.from({ length: count }, (_, index) => (
                      <Redacted key={index} label={t.redacted} />
                    ))}
                  </CodeLine>
                ))}
              </CodeBox>
            ))}
          </div>
        </section>
      ))}

      <NewScanLink lang={lang} />
    </div>
  );
};

const NewScanLink: React.FC<WithLang> = ({ lang }) => (
  <Link
    href={href(lang, "/")}
    className="mx-auto rounded px-6 py-2 text-base font-semibold text-zinc-100 ring-1 ring-zinc-600 duration-150 hover:bg-white hover:text-zinc-900 hover:ring-white"
  >
    {messages[lang].result.again}
  </Link>
);

const ScanId: React.FC<WithLang<{ id: string }>> = ({ id, lang }) => {
  const t = messages[lang].scanId;
  const [copied, setCopied] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const idRef = useRef<HTMLSpanElement>(null);
  const Icon = copied ? ClipboardDocumentCheckIcon : ClipboardDocumentIcon;
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <div className="flex items-stretch">
        <p className="min-w-0 grow break-all rounded-l border border-r-0 border-zinc-600 px-4 py-2 text-sm leading-6 text-zinc-300">
          {t.label} <span ref={idRef} className="ml-2 font-mono text-zinc-100">{id}</span>
        </p>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-2 rounded-r border border-zinc-300 bg-zinc-100 px-4 text-sm font-medium text-zinc-800 duration-150 hover:bg-white"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(id);
              setCopied(true);
            } catch {
              // 브라우저가 복사를 막으면 ID를 선택해 두고 직접 복사하게 한다.
              if (idRef.current) window.getSelection()?.selectAllChildren(idRef.current);
              setBlocked(true);
            }
          }}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {copied ? t.copied : t.copy}
        </button>
      </div>
      <p className="text-center text-sm text-zinc-400" aria-live="polite">
        {blocked ? t.blocked : t.hint}
      </p>
    </div>
  );
};
