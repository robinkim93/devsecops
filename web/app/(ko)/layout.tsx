import { Shell } from "@components/shell";

export default function KoreanLayout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ko">{children}</Shell>;
}
