/** 로고 모양. 대괄호 한 쌍에서 오른쪽 괄호가 위로 어긋나 있다. 어긋난 쪽에만 강조색을 쓴다. */
export const LogoMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 32 32" fill="none" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M13 7.5H7v20h6" stroke="currentColor" />
    <path d="M19 4.5h6v20h-6" className="stroke-amber-400" />
  </svg>
);

/** 로고 모양과 이름. Code는 굵게, stray는 옅게 쓴다. */
export const Logo: React.FC = () => (
  <span className="flex items-center gap-2.5">
    <LogoMark className="size-7" />
    <span>
      Code<span className="font-medium text-zinc-400">stray</span>
    </span>
  </span>
);
