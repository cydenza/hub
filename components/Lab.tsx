"use client";

import { useState } from "react";
import { COPY, ago } from "@/lib/i18n";
import type { LabItem, Locale } from "@/lib/types";

export function Lab({
  items,
  locale,
  now,
}: {
  items: LabItem[];
  locale: Locale;
  /** Stamped on the server so the rendered age can't drift on hydration. */
  now: number;
}) {
  const copy = COPY[locale];
  const [open, setOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <section className="lab">
      <button
        type="button"
        className="lab__toggle"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="chev">›</span>
        <span>
          {open ? copy.labClose : copy.labOpen.replace("{n}", String(items.length))}
        </span>
        <span className="note">{copy.labNote}</span>
      </button>

      {open ? (
        <div>
          <div className="lab__scroll">
            <table>
              <thead>
                <tr>
                  <th>{copy.th.name}</th>
                  <th>{copy.th.framework}</th>
                  <th>{copy.th.deploy}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.slug}>
                    <td className="slug">{item.slug}</td>
                    <td>{item.framework}</td>
                    <td>{ago(item.updatedAt, locale, now)}</td>
                    <td>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.slug}
                      >
                        →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lab__hint">{copy.labHint}</p>
        </div>
      ) : null}
    </section>
  );
}
