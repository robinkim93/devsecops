import { messages, type Lang } from "./i18n";

export type Finding = { file: string; line: number; rule: string; explain: string };

export type Scan = {
  scan_id: string;
  status: "waiting" | "running" | "done" | "failed";
  findings: Finding[];
  fix_steps: string[];
  error: string | null;
};

async function request<T>(path: string, lang: Lang, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${path}?lang=${lang}`, init);
  } catch (e) {
    if (init?.signal?.aborted) throw e;
    throw new Error(messages[lang].errors.offline);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof body.detail === "string" ? body.detail : messages[lang].errors.unknown);
  }
  return body as T;
}

export const createScan = (url: string, lang: Lang) =>
  request<{ scan_id: string }>("/scans", lang, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

export const readScan = (id: string, lang: Lang, signal?: AbortSignal) =>
  request<Scan>(`/scans/${encodeURIComponent(id)}`, lang, { signal });
