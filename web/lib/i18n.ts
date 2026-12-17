import type { Metadata } from "next";

export type Lang = "ko" | "en";

/** 언어에 맞는 화면 주소. 한국어는 /, 영어는 /en 아래에 있다. */
export const href = (lang: Lang, path: "/" | "/result") =>
  lang === "ko" ? path : path === "/" ? "/en" : `/en${path}`;

const ko = {
  meta: {
    title: "Codestray | GitHub 저장소 비밀번호·API 키 유출 검사",
    result: "검사 결과 | Codestray",
    description: "GitHub 공개 저장소의 코드에 남은 비밀번호와 API 키를 찾고 고칠 순서를 알려 줍니다.",
  },
  nav: { scan: "검사", result: "결과 보기" },
  home: {
    title: "코드에 남은 비밀번호를 찾아 드립니다",
    lead: "GitHub 공개 저장소의 주소를 넣으세요. 비밀번호와 API 키로 보이는 값의 위치와 고칠 순서를 알려 드립니다.",
    exampleTitle: "값은 가리고, 위치와 고칠 방법을 알려 드립니다",
    exampleBody:
      "코드에 비밀번호를 적으면 저장소를 보는 사람 모두가 그 값을 쓸 수 있습니다. 찾은 자리마다 왜 위험한지 한국어로 설명합니다. 코드 상자는 예시입니다.",
    exampleFile: "예시: config.py",
    factsTitle: "검사하기 전에 알아 두세요",
    facts: [
      {
        title: "찾은 값은 보여 주지 않습니다",
        body: "결과에는 파일 이름, 줄 번호, 값의 종류만 나옵니다. 값 자체는 저장하지 않습니다.",
      },
      { title: "내려받은 코드는 지웁니다", body: "검사가 끝나면 코드를 바로 지웁니다. 검사가 실패해도 지웁니다." },
      { title: "지금 코드만 검사합니다", body: "옛 커밋은 검사하지 않습니다. 저장소 크기는 100MB까지 됩니다." },
    ],
  },
  form: {
    label: "GitHub 저장소 주소",
    placeholder: "https://github.com/소유자/저장소",
    submit: "검사하기",
    loading: "검사 요청 중",
  },
  lookup: {
    title: "검사 결과 보기",
    lead: "검사할 때 받은 검사 ID를 넣으세요. 서버를 다시 켜면 이전 결과는 사라집니다.",
    submit: "결과 보기",
  },
  result: {
    steps: { waiting: "대기 중", running: "검사 중", done: "끝남" },
    scanning: "검사하고 있습니다",
    found: (count: number) => `비밀 값으로 보이는 곳 ${count}개`,
    count: (count: number) => `${count}개`,
    none: "비밀 값을 찾지 못했습니다",
    noneBody: "지금 코드에서는 비밀번호나 API 키로 보이는 값이 나오지 않았습니다. 옛 커밋은 검사하지 않았습니다.",
    fixTitle: "고칠 순서",
    failed: "검사하지 못했습니다",
    loadFailed: "결과를 불러오지 못했습니다",
    again: "다른 저장소 검사하기",
    redacted: "가린 값",
  },
  scanId: {
    label: "검사 ID",
    copy: "복사",
    copied: "복사함",
    hint: "이 ID나 지금 주소로 결과를 다시 볼 수 있습니다.",
    blocked: "브라우저가 복사를 막았습니다. 선택된 ID를 직접 복사하세요.",
  },
  errors: {
    offline: "서버에 연결할 수 없습니다. 서버가 켜져 있는지 확인하세요.",
    unknown: "요청을 처리하지 못했습니다.",
  },
};

const en: typeof ko = {
  meta: {
    title: "Codestray | Find leaked passwords and API keys in GitHub repos",
    result: "Scan results | Codestray",
    description: "Find passwords and API keys left in a public GitHub repository, and see what to fix first.",
  },
  nav: { scan: "Scan", result: "Results" },
  home: {
    title: "Find the passwords left in your code",
    lead: "Enter the address of a public GitHub repository. See where passwords and API keys appear, and what to fix first.",
    exampleTitle: "The value stays hidden. You see where it is and how to fix it.",
    exampleBody:
      "Anyone who can see a repository can use a password written in its code. Each result explains the risk in plain English. The code box is an example.",
    exampleFile: "Example: config.py",
    factsTitle: "Before you scan",
    facts: [
      {
        title: "Found values are never shown",
        body: "Results list only the file name, line number and type. The value itself is not stored.",
      },
      {
        title: "Downloaded code is deleted",
        body: "The code is deleted as soon as the scan ends, even if the scan fails.",
      },
      {
        title: "Only the current code is scanned",
        body: "Old commits are not scanned. Repositories can be up to 100 MB.",
      },
    ],
  },
  form: {
    label: "GitHub repository address",
    placeholder: "https://github.com/owner/repository",
    submit: "Scan",
    loading: "Requesting scan",
  },
  lookup: {
    title: "View scan results",
    lead: "Enter the scan ID you received. Earlier results are lost when the server restarts.",
    submit: "View results",
  },
  result: {
    steps: { waiting: "Waiting", running: "Scanning", done: "Done" },
    scanning: "Scanning the repository",
    found: (count) => (count === 1 ? "1 possible secret found" : `${count} possible secrets found`),
    count: (count) => `${count} found`,
    none: "No secrets found",
    noneBody: "Nothing in the current code looks like a password or API key. Old commits were not scanned.",
    fixTitle: "What to do, in order",
    failed: "The scan did not finish",
    loadFailed: "The results could not be loaded",
    again: "Scan another repository",
    redacted: "Hidden value",
  },
  scanId: {
    label: "Scan ID",
    copy: "Copy",
    copied: "Copied",
    hint: "Use this ID or the current address to see these results again.",
    blocked: "The browser blocked copying. Copy the selected ID yourself.",
  },
  errors: {
    offline: "The server cannot be reached. Check that it is running.",
    unknown: "The request could not be processed.",
  },
};

export const messages: Record<Lang, typeof ko> = { ko, en };

export const metadataFor = (lang: Lang, page: "title" | "result"): Metadata => ({
  title: messages[lang].meta[page],
  description: messages[lang].meta.description,
});
