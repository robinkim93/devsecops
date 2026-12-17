import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "../globals.css";
import { Header } from "@components/header";
import type { Lang } from "@lib/i18n";

/** 두 언어가 함께 쓰는 바깥 틀 */
export const Shell: React.FC<{ lang: Lang; children: React.ReactNode }> = ({ lang, children }) => (
  <html lang={lang}>
    <body className="relative min-h-screen bg-black bg-gradient-to-tr from-zinc-900/50 to-zinc-700/30 font-sans text-zinc-100 antialiased">
      <Header lang={lang} />
      <main className="min-h-[80vh]">{children}</main>
    </body>
  </html>
);
