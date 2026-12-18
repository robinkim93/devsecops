import { CheckIcon } from "@heroicons/react/16/solid";
import { messages, type Lang } from "@lib/i18n";

type Item = { label: string; caught: boolean };
type Phase = "before" | "after";

/** 줄마다 한 바퀴 도는 시간(초). 줄마다 달라야 같은 무늬가 되풀이되어 보이지 않는다. */
const SECONDS = [26, 34, 30];

// 두 겹의 칩이 정확히 겹쳐야 하므로, 너비에 영향을 주는 값은 여기 한 곳에만 둔다.
const chipBase = "flex shrink-0 items-center gap-2 whitespace-nowrap rounded border px-3 py-1.5 text-sm font-medium";

const chipLook = (phase: Phase, caught: boolean) => {
  if (phase === "before") return "border-zinc-700 bg-zinc-900 text-zinc-300";
  return caught
    ? "border-zinc-100 bg-zinc-100 text-zinc-900"
    : "border-dashed border-zinc-800 bg-transparent text-zinc-600";
};

const Chip: React.FC<{ item: Item; phase: Phase }> = ({ item, phase }) => (
  <li className={`${chipBase} ${chipLook(phase, item.caught)}`}>
    <span className="flex size-4 items-center justify-center">
      {phase === "after" && item.caught ? (
        <CheckIcon className="size-4" />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-60" />
      )}
    </span>
    {item.label}
  </li>
);

const Rows: React.FC<{ rows: Item[][]; phase: Phase }> = ({ rows, phase }) => (
  <div className="flex flex-col gap-3 py-10">
    {rows.map((row, index) => (
      <div
        key={index}
        className="stream-track flex w-max"
        style={{ animationDuration: `${SECONDS[index % SECONDS.length]}s`, animationDelay: `${-7 * index}s` }}
      >
        {/* 같은 묶음을 두 번 그린다. 절반만큼 움직이면 처음과 같은 그림이 되어 끊김이 없다. */}
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex gap-3 pr-3">
            {row.map((item) => (
              <Chip key={item.label} item={item} phase={phase} />
            ))}
          </ul>
        ))}
      </div>
    ))}
  </div>
);

/**
 * 보안 문제의 종류가 왼쪽에서 오른쪽으로 흐른다. 가운데 선을 지나면 Codestray가 찾는 종류만 밝아진다.
 * 같은 줄을 두 겹으로 그리고 선의 왼쪽과 오른쪽을 각각 잘라 보여 준다. 그래서 JavaScript 없이 움직인다.
 */
export const ThreatStream: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = messages[lang].home.stream;
  return (
    <section className="mx-auto max-w-5xl border-t border-zinc-500/10 py-20">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold leading-snug tracking-tight text-zinc-100">{t.title}</h2>
        <p className="mt-4 leading-7 text-zinc-400">{t.body}</p>
      </div>

      <div className="stream relative mt-10 overflow-hidden rounded border border-zinc-700 bg-black/30" aria-hidden="true">
        <div className="stream-fade">
          <div className="stream-before">
            <Rows rows={t.rows} phase="before" />
          </div>
          <div className="stream-after absolute inset-0">
            <Rows rows={t.rows} phase="after" />
          </div>
        </div>
        <div className="stream-line absolute inset-y-0 left-1/2 w-px" />
        <span className="absolute left-1/2 top-0 -translate-x-1/2 rounded-b bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-900">
          Codestray
        </span>
      </div>

      <dl className="mt-10 grid gap-10 sm:grid-cols-2">
        {[t.found, t.missed].map(({ title, body }) => (
          <div key={title}>
            <dt className="font-semibold text-zinc-100">{title}</dt>
            <dd className="mt-2 leading-7 text-zinc-400">{body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
