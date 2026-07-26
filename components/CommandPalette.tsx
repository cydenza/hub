"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { COPY } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export type PaletteItem = {
  slug: string;
  label: string;
  tier: string;
  url: string;
  /** Pre-lowercased haystack: slug, both names, stack. */
  hay: string;
};

type Copy = (typeof COPY)[Locale]["palette"];

/**
 * Mounted only while open, so mounting is the reset - there is no state to
 * clear on the way in.
 */
export function CommandPalette({
  onClose,
  items,
  copy,
}: {
  onClose: () => void;
  items: PaletteItem[];
  copy: Copy;
}) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => item.hay.includes(needle));
  }, [items, query]);

  // Keep the highlighted row on screen while arrowing through a long list.
  useEffect(() => {
    listRef.current?.children[cursor]?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const go = (url: string) => {
    onClose();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const move = (delta: number) => {
    if (!matches.length) return;
    setCursor((current) => (current + delta + matches.length) % matches.length);
  };

  return (
    <div
      className="pal"
      role="dialog"
      aria-modal="true"
      aria-label={copy.label}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="pal__box">
        <input
          className="pal__in"
          placeholder={copy.placeholder}
          value={query}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          aria-controls="pal-list"
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            }
            if (event.key === "Enter" && matches[cursor]) {
              event.preventDefault();
              go(matches[cursor].url);
            }
          }}
        />

        <div className="pal__list" id="pal-list" role="listbox" ref={listRef}>
          {matches.length === 0 ? (
            <div className="pal__empty">{copy.empty}</div>
          ) : (
            matches.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                role="option"
                className="pal__item"
                aria-selected={index === cursor}
                onMouseEnter={() => setCursor(index)}
                onClick={() => go(item.url)}
              >
                <span className="pal__slug">{item.slug}</span>
                <span className="pal__nm">{item.label}</span>
                <span className="pal__tier">{item.tier}</span>
              </button>
            ))
          )}
        </div>

        <div className="pal__foot">
          <span>↑↓ {copy.move}</span>
          <span>↵ {copy.open}</span>
          <span>esc {copy.close}</span>
        </div>
      </div>
    </div>
  );
}
