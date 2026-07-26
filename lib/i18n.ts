import type { Locale } from "./types";

export const LOCALES: Locale[] = ["ko", "en"];

export function isLocale(value: string): value is Locale {
  return (LOCALES as string[]).includes(value);
}

export function other(locale: Locale): Locale {
  return locale === "ko" ? "en" : "ko";
}

/** Relative deploy age, in the reader's language. */
export function ago(timestamp: number | null, locale: Locale, now: number): string {
  if (timestamp == null) return locale === "ko" ? "알 수 없음" : "unknown";

  const days = Math.max(0, Math.round((now - timestamp) / 86_400_000));
  if (days < 1) return locale === "ko" ? "오늘" : "today";
  if (days < 7) return locale === "ko" ? `${days}일 전` : `${days}d ago`;
  if (days < 30) {
    const weeks = Math.round(days / 7);
    return locale === "ko" ? `${weeks}주 전` : `${weeks}w ago`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return locale === "ko" ? `${months}개월 전` : `${months}mo ago`;
  }
  const years = Math.round(days / 365);
  return locale === "ko" ? `${years}년 전` : `${years}y ago`;
}

type Copy = {
  meta: { title: string; description: string };
  eyebrow: string;
  /** Second line carries the accent, so it is split out rather than marked up. */
  headline: { first: string; accent: string; rest: string };
  lede: string;
  github: string;
  mail: string;
  instr: { source: string; scope: string; tiers: string; synced: string; resync: string; resyncing: string };
  projects: string;
  projectsNote: string;
  lab: string;
  labOpen: string;
  labClose: string;
  labNote: string;
  labHint: string;
  th: { name: string; framework: string; deploy: string };
  ghost: [string, string];
  emptyBoard: string;
  degraded: string;
  palette: { placeholder: string; move: string; open: string; close: string; empty: string; label: string };
  footer: string;
};

export const COPY: Record<Locale, Copy> = {
  ko: {
    meta: {
      title: "cyden — 프로젝트",
      description:
        "Vercel 계정을 직접 읽어서 만든 프로젝트 목록. 새로 배포하면 여기에도 알아서 올라옵니다.",
    },
    eyebrow: "개인 프로젝트 허브",
    headline: { first: "만들고 배포한 것들,", accent: "여기서 바로", rest: " 엽니다" },
    lede: "Vercel 계정을 직접 읽어서 이 목록을 만듭니다. 새로 배포하면 이 페이지에도 알아서 올라옵니다.",
    github: "GitHub",
    mail: "메일",
    instr: {
      source: "소스",
      scope: "범위",
      tiers: "정식 / 실험",
      synced: "마지막 동기화",
      resync: "다시 읽기",
      resyncing: "읽는 중…",
    },
    projects: "프로젝트",
    projectsNote: "hub.json 을 갖춘 것",
    lab: "실험실",
    labOpen: "실험실 {n}개 보기",
    labClose: "실험실 접기",
    labNote: "hub.json 없음",
    labHint:
      "다듬는 중인 것들입니다. hub.json 을 넣고 배포하면 위쪽 정식 목록으로 올라갑니다.",
    th: { name: "이름", framework: "프레임워크", deploy: "최근 배포" },
    ghost: ["새 프로젝트에 ", " 을 넣고 배포하면 다음 동기화 때 이 자리에 올라옵니다."],
    emptyBoard: "아직 올라온 프로젝트가 없습니다. hub.json 을 갖춘 프로젝트를 배포하면 여기에 표시됩니다.",
    degraded: "목록을 새로 읽지 못해 마지막으로 성공한 결과를 보여주고 있습니다",
    palette: {
      placeholder: "프로젝트 검색…",
      move: "이동",
      open: "열기",
      close: "닫기",
      empty: "결과 없음",
      label: "프로젝트로 이동",
    },
    footer: "Vercel API 에서 읽어옴",
  },
  en: {
    meta: {
      title: "cyden — Projects",
      description:
        "A project list built by reading my Vercel account directly. Deploy something new and it shows up here on its own.",
    },
    eyebrow: "Personal project hub",
    headline: { first: "Everything I build and ship,", accent: "opened right", rest: " from here" },
    lede: "This page reads my Vercel account directly to build the list. Deploy something new and it shows up here on its own.",
    github: "GitHub",
    mail: "Email",
    instr: {
      source: "SOURCE",
      scope: "SCOPE",
      tiers: "LISTED / LAB",
      synced: "LAST SYNC",
      resync: "Re-read",
      resyncing: "Reading…",
    },
    projects: "Projects",
    projectsNote: "shipping a hub.json",
    lab: "Lab",
    labOpen: "{n} more in the lab",
    labClose: "Hide the lab",
    labNote: "no hub.json",
    labHint:
      "Still rough. Drop in a hub.json and the next sync promotes it to the list above.",
    th: { name: "NAME", framework: "FRAMEWORK", deploy: "LAST DEPLOY" },
    ghost: ["Drop a ", " into a project and the next sync lands it in this slot."],
    emptyBoard: "Nothing listed yet. Deploy a project with a hub.json and it lands here.",
    degraded: "Couldn't re-read the list, so this is the last board that resolved",
    palette: {
      placeholder: "Search projects…",
      move: "move",
      open: "open",
      close: "close",
      empty: "No matches",
      label: "Go to project",
    },
    footer: "read from the Vercel API",
  },
};
