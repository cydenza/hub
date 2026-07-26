"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CommandPalette, type PaletteItem } from "./CommandPalette";
import { COPY, other } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** The platform never changes mid-session, so there is nothing to subscribe to. */
const subscribeNever = () => () => {};
const readIsMac = () => /mac/i.test(navigator.platform || navigator.userAgent);

export function TopBar({
  locale,
  tally,
  syncedAt,
  items,
}: {
  locale: Locale;
  tally: number;
  syncedAt: string;
  items: PaletteItem[];
}) {
  const copy = COPY[locale];
  const [open, setOpen] = useState(false);

  // Windows and Linux have no ⌘, and the glyph is missing from most mono faces.
  // The server can't know the platform, so this reads it through
  // useSyncExternalStore: the server snapshot renders the neutral label and the
  // client corrects it without an effect or a hydration mismatch.
  const isMac = useSyncExternalStore(subscribeNever, readIsMac, () => false);
  const modifier = isMac ? "⌘K" : "CTRL K";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const current = root.dataset.theme;
    const isDark = current
      ? current === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = isDark ? "light" : "dark";

    root.dataset.theme = next;
    try {
      localStorage.setItem("hub-theme", next);
    } catch {
      // Private mode: the choice just won't outlive the tab.
    }
  };

  return (
    <>
      <header className="bar">
        <div className="bar__in">
          <span className="mark">
            cyden
            <i />
          </span>

          <div className="bar__meta">
            <span>
              SOURCE <b>VERCEL API</b>
            </span>
            <span>
              SYNC <b>{syncedAt}</b>
            </span>
            <span>
              {tally} {locale === "ko" ? "프로젝트" : "PROJECTS"}
            </span>
          </div>

          <div className="bar__ctl">
            <button
              type="button"
              className="btn-q"
              onClick={() => setOpen(true)}
              title={copy.palette.label}
            >
              {modifier}
            </button>

            <Link className="btn-q" href={`/${other(locale)}`} aria-label="Language">
              {other(locale).toUpperCase()}
            </Link>

            <button
              type="button"
              className="btn-q btn-q--ico"
              onClick={toggleTheme}
              aria-label="Theme"
            >
              <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
                <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M6 1a5 5 0 0 0 0 10z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <CommandPalette onClose={() => setOpen(false)} items={items} copy={copy.palette} />
      ) : null}
    </>
  );
}
