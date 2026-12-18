"use client";
import { useState, useSyncExternalStore } from "react";
import { CheckIcon } from "@heroicons/react/16/solid";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import { CodeBox, CodeLine, Redacted } from "@components/code";
import { messages, type Lang } from "@lib/i18n";

/** 나타나는 순서를 늦추는 값(초). globals.css의 .pv-in이 읽는다. */
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as React.CSSProperties;

const noop = () => () => {};
/** 서버가 만든 HTML에서는 false, 브라우저에서 React가 붙은 뒤에는 true */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

const Beam: React.FC<{ className: string }> = ({ className }) => (
  <span className={`${className} pointer-events-none absolute inset-x-0 top-0 h-px bg-zinc-100 opacity-0 shadow-[0_0_16px_2px_rgba(219,227,248,0.5)]`} />
);

/**
 * 주소 입력 → 검사 → 찾은 값 → 고칠 순서를 차례로 보여 주는 예시. 값은 실제 검사 결과가 아니다.
 * 장면마다 보이지 않는 타이머(.pv-timer)의 CSS 애니메이션이 끝나면 다음 장면으로 넘어간다.
 * 마우스를 올리면 모든 애니메이션이 멈추므로 타이머도 멈춘다.
 * 움직임 줄이기를 켠 기기에서는 타이머가 돌지 않으므로 자동으로 넘어가지 않는다.
 */
export const ResultPreview: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = messages[lang].home;
  const r = messages[lang].result;
  const f = messages[lang].form;
  const p = t.preview;
  // run: 같은 탭을 다시 눌러도 진행 막대가 처음부터 돌게 하는 값
  const [{ scene, run }, setState] = useState({ scene: 0, run: 0 });
  // React가 붙기 전에 타이머가 끝나면 끝났다는 신호를 받을 곳이 없어 첫 장면에서 멈춘다.
  // 그래서 React가 붙은 뒤에만 타이머와 장면 애니메이션을 시작한다.
  const ready = useHydrated();

  const scenes: { tab: number; ms: number; body: React.ReactNode }[] = [
    {
      tab: 0,
      ms: 2900,
      body: (
        <div className="flex flex-col gap-4">
          <div className="rounded border border-zinc-600 bg-black/30 px-3 py-2">
            <p className="text-xs font-medium text-zinc-300">{f.label}</p>
            <p className="py-1 font-mono text-xs text-zinc-100 sm:text-sm">
              <span
                className="pv-type inline-block overflow-hidden whitespace-nowrap border-r-2 border-zinc-100 align-bottom"
                style={{ "--n": p.url.length, width: `${p.url.length}ch` } as React.CSSProperties}
              >
                {p.url}
              </span>
            </p>
          </div>
          <p className="pv-press flex h-12 items-center justify-center rounded bg-zinc-100 font-semibold text-zinc-900">
            {f.submit}
          </p>
        </div>
      ),
    },
    {
      tab: 1,
      ms: 2900,
      body: (
        <div>
          <p className="flex items-center gap-2 text-lg font-semibold text-zinc-100">
            <Cog6ToothIcon className="size-5 motion-safe:animate-spin" aria-hidden="true" />
            {r.scanning}
          </p>
          <div className="relative mt-4 h-40 overflow-hidden rounded border border-zinc-700 bg-black/30 font-mono text-sm">
            <ul className="pv-files px-4 py-2">
              {p.files.map((file) => {
                const hit = p.groups.some((group) => group.file === file);
                return (
                  <li key={file} className={`flex items-center gap-2 leading-7 ${hit ? "text-zinc-100" : "text-zinc-500"}`}>
                    <span className={`size-1.5 rounded-full ${hit ? "bg-zinc-100" : "bg-zinc-700"}`} />
                    {file}
                  </li>
                );
              })}
            </ul>
            <Beam className="pv-beam" />
          </div>
        </div>
      ),
    },
    {
      tab: 2,
      ms: 2600,
      body: (
        <div>
          <p className="pv-in text-2xl font-bold tracking-tight text-zinc-100">{r.found(p.count)}</p>
          <ol className="pv-in mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-zinc-100" style={delay(0.15)}>
            {(["waiting", "running", "done"] as const).map((step) => (
              <li key={step} className="flex items-center gap-1.5">
                <CheckIcon className="size-4" aria-hidden="true" />
                {r.steps[step]}
              </li>
            ))}
          </ol>
          <ul className="mt-6">
            {p.groups.map((group, index) => (
              <li
                key={group.rule}
                className="pv-in flex items-baseline justify-between border-t border-zinc-600 py-3"
                style={delay(0.4 + index * 0.25)}
              >
                <span className="font-mono text-zinc-100">{group.rule}</span>
                <span className="text-sm text-zinc-400">{r.count(group.lines.length)}</span>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    ...p.groups.map((group) => ({
      tab: 2,
      ms: 3000,
      body: (
        <div>
          <div className="pv-in flex flex-wrap items-baseline gap-x-3">
            <h3 className="break-all font-mono text-lg font-semibold text-zinc-100">{group.rule}</h3>
            <p className="text-sm text-zinc-400">{r.count(group.lines.length)}</p>
          </div>
          <p className="pv-in mb-4 mt-2 text-sm leading-6 text-zinc-400" style={delay(0.15)}>
            {group.explain}
          </p>
          <div className="pv-in relative" style={delay(0.3)}>
            <CodeBox title={group.file}>
              {group.lines.map((line) => (
                <CodeLine key={line} number={line}>
                  <Redacted label={r.redacted} />
                </CodeLine>
              ))}
            </CodeBox>
            <Beam className="pv-beam-once" />
          </div>
        </div>
      ),
    })),
    {
      tab: 3,
      ms: 4200,
      body: (
        <ol className="flex flex-col gap-4">
          {p.fixSteps.map(({ name, body }, index) => (
            <li
              key={name}
              className={`pv-in ${index ? "border-t border-zinc-600 pt-3" : ""}`}
              style={delay(0.1 + index * 0.5)}
            >
              <p className="text-sm font-semibold text-zinc-100">
                {index + 1}. {name}
              </p>
              <p className="mt-1 text-sm leading-6 text-zinc-400">{body}</p>
            </li>
          ))}
        </ol>
      ),
    },
  ];

  const tab = scenes[scene].tab;
  const tabMs = scenes.filter((s) => s.tab === tab).reduce((sum, s) => sum + s.ms, 0);

  return (
    <section className="mx-auto grid max-w-5xl items-center gap-10 border-t border-zinc-500/10 py-20 lg:grid-cols-2">
      <div>
        <h2 className="text-3xl font-bold leading-snug tracking-tight text-zinc-100">{t.exampleTitle}</h2>
        <p className="mt-4 leading-7 text-zinc-400">{t.exampleBody}</p>
      </div>

      <div className="preview overflow-hidden rounded border border-zinc-700 bg-black/30">
        <div className="flex border-b border-zinc-700 bg-zinc-100/5" role="tablist" aria-label={p.badge}>
          {p.tabs.map((name, index) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={index === tab}
              onClick={() => setState({ scene: scenes.findIndex((s) => s.tab === index), run: run + 1 })}
              className={`relative min-w-0 flex-1 truncate px-2 py-3 text-xs font-medium duration-150 hover:text-zinc-50 sm:text-sm ${
                index === tab ? "text-zinc-100" : "text-zinc-400"
              }`}
            >
              {name}
              {ready && index === tab ? (
                <span
                  key={run}
                  className="pv-bar absolute inset-x-0 bottom-0 h-0.5 origin-left bg-zinc-100"
                  style={{ animationDuration: `${tabMs}ms` }}
                />
              ) : null}
            </button>
          ))}
        </div>

        {ready ? (
          <span
            key={`${scene}-${run}`}
            className="pv-timer absolute size-0"
            style={{ animationDuration: `${scenes[scene].ms}ms` }}
            onAnimationEnd={() => setState({ scene: (scene + 1) % scenes.length, run })}
          />
        ) : null}

        {/* 모든 장면을 같은 칸에 겹쳐 둔다. 그래서 높이는 가장 긴 장면에 맞고, 장면이 바뀌어도 화면이 밀리지 않는다. */}
        <div className="grid items-center p-5">
          {scenes.map(({ body }, index) => (
            <div
              key={index}
              data-active={ready && index === scene}
              aria-hidden={index !== scene}
              className={`pv-scene col-start-1 row-start-1 min-w-0 transition-opacity duration-300 ${
                index === scene ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {body}
            </div>
          ))}
        </div>
        <p className="border-t border-zinc-700 px-5 py-2 text-xs text-zinc-400">{p.badge}</p>
      </div>
    </section>
  );
};
