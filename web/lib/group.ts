import type { Finding } from "./api";

export type FileGroup = { file: string; lines: { line: number; count: number }[] };
export type RuleGroup = { rule: string; explain: string; total: number; files: FileGroup[] };

/** 같은 설명이 되풀이되지 않게 시크릿 종류 → 파일 → 줄 순서로 묶는다. */
export function groupFindings(findings: Finding[]): RuleGroup[] {
  const rules = new Map<string, { explain: string; total: number; files: Map<string, Map<number, number>> }>();

  for (const { rule, explain, file, line } of findings) {
    const group = rules.get(rule) ?? { explain, total: 0, files: new Map() };
    rules.set(rule, group);
    group.total += 1;
    const lines = group.files.get(file) ?? new Map<number, number>();
    group.files.set(file, lines);
    lines.set(line, (lines.get(line) ?? 0) + 1);
  }

  return [...rules]
    .map(([rule, { explain, total, files }]) => ({
      rule,
      explain,
      total,
      files: [...files]
        .map(([file, lines]) => ({
          file,
          lines: [...lines].map(([line, count]) => ({ line, count })).sort((a, b) => a.line - b.line),
        }))
        .sort((a, b) => a.file.localeCompare(b.file, "ko", { numeric: true })),
    }))
    .sort((a, b) => b.total - a.total);
}
