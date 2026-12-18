"use client";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { href, messages, type Lang } from "@lib/i18n";
import { Logo } from "@components/logo";

const linkClass = (current: boolean) =>
  `flex items-center px-2 py-2 text-sm duration-150 hover:text-zinc-50 sm:px-3 sm:text-base ${
    current ? "text-zinc-100" : "text-zinc-400"
  }`;

export const Header: React.FC<{ lang: Lang }> = ({ lang }) => {
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const t = messages[lang].nav;
  const navigation = [
    { name: t.scan, href: href(lang, "/") },
    { name: t.result, href: href(lang, "/result") },
  ];
  const page = pathname.endsWith("/result") ? "/result" : "/";

  return (
    <header className="top-0 z-30 w-full bg-zinc-950/50 px-4 backdrop-blur sm:fixed">
      <div className="container mx-auto">
        <div className="flex flex-col items-center justify-between gap-2 pt-6 sm:h-20 sm:flex-row sm:pt-0">
          <Link
            href={href(lang, "/")}
            className="text-2xl font-semibold tracking-tight text-zinc-100 duration-150 hover:text-white"
            aria-label="Codestray"
          >
            <Logo />
          </Link>
          <nav>
            <ul className="flex flex-wrap items-center justify-end gap-1 sm:gap-4">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={linkClass(pathname === item.href)}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://github.com/robinkim93/devsecops"
                  className={linkClass(false)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
              <li>
                <Suspense fallback={<LanguageLink lang={lang} page={page} query="" />}>
                  <LanguageLinkWithQuery lang={lang} page={page} />
                </Suspense>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};

type LanguageLinkProps = { lang: Lang; page: "/" | "/result" };

/** 보고 있던 검사 결과를 그대로 다른 언어로 연다. */
const LanguageLinkWithQuery: React.FC<LanguageLinkProps> = (props) => {
  const query = useSearchParams().toString();
  return <LanguageLink {...props} query={query ? `?${query}` : ""} />;
};

const LanguageLink: React.FC<LanguageLinkProps & { query: string }> = ({ lang, page, query }) => {
  const other: Lang = lang === "ko" ? "en" : "ko";
  return (
    <Link
      href={href(other, page) + query}
      lang={other}
      hrefLang={other}
      className="ml-1 flex items-center rounded px-3 py-1.5 text-sm text-zinc-200 ring-1 ring-zinc-600 duration-150 hover:text-white hover:ring-zinc-300"
    >
      {other === "en" ? "English" : "한국어"}
    </Link>
  );
};
