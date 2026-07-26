"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { resync } from "@/app/actions";
import { COPY } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function Instrument({
  locale,
  source,
  scope,
  listed,
  lab,
  syncedAt,
}: {
  locale: Locale;
  source: string;
  scope: string;
  listed: number;
  lab: number;
  syncedAt: string;
}) {
  const copy = COPY[locale].instr;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(false);

  const running = pending || busy;

  const onResync = () => {
    setBusy(true);
    // Drives the accent line down the board while the server re-reads.
    document.documentElement.dataset.resync = "1";

    void resync(locale)
      .then(() => start(() => router.refresh()))
      .finally(() => {
        delete document.documentElement.dataset.resync;
        setBusy(false);
      });
  };

  return (
    <aside className="instr" aria-label="status">
      <div className="instr__row">
        <span>{copy.source}</span>
        <b>{source.includes("vercel") ? "/v10/projects" : "fixtures"}</b>
      </div>
      <div className="instr__row">
        <span>{copy.scope}</span>
        <b>{scope}</b>
      </div>
      <div className="instr__row">
        <span>{copy.tiers}</span>
        <b>
          {listed} / {lab}
        </b>
      </div>
      <div className="instr__row">
        <span>{copy.synced}</span>
        <b>{syncedAt}</b>
      </div>

      <button type="button" className="instr__act" onClick={onResync} disabled={running}>
        {running ? copy.resyncing : copy.resync}
      </button>
    </aside>
  );
}
