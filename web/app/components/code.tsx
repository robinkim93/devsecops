/** 줄 번호가 있는 코드 상자. EnvShare의 입력 상자 모양을 그대로 쓴다. */
export const CodeBox: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="overflow-hidden rounded border border-zinc-700 bg-black/30 text-left font-mono text-sm">
    {title ? (
      <p className="break-all border-b border-zinc-700 bg-zinc-100/5 px-4 py-2 text-zinc-300">{title}</p>
    ) : null}
    <ol className="py-2">{children}</ol>
  </div>
);

export const CodeLine: React.FC<{ number: number; children: React.ReactNode }> = ({ number, children }) => (
  <li className="flex items-center leading-7">
    <span className="w-14 shrink-0 select-none border-r border-zinc-300/10 pr-3 text-right text-zinc-400">
      {number}
    </span>
    <span className="flex min-w-0 flex-wrap items-center gap-2 px-4 text-zinc-300">{children}</span>
  </li>
);

/** 가린 값. 길이는 실제 값과 관계없이 늘 같다. */
export const Redacted: React.FC<{ label: string }> = ({ label }) => (
  <span className="redacted inline-block h-4 w-36 rounded-sm bg-zinc-300">
    <span className="sr-only">{label}</span>
  </span>
);
