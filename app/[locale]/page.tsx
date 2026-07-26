import { notFound } from "next/navigation";
import { Board } from "@/components/Board";
import type { PaletteItem } from "@/components/CommandPalette";
import { Instrument } from "@/components/Instrument";
import { Lab } from "@/components/Lab";
import { TopBar } from "@/components/TopBar";
import { getBoard } from "@/lib/board";
import { COPY, isLocale } from "@/lib/i18n";
import { GITHUB, MAIL } from "@/lib/site";

/** Ten minutes between reads of the Vercel API; the button forces one sooner. */
export const revalidate = 600;

export default async function HubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = COPY[locale];
  const board = await getBoard();

  const paletteItems: PaletteItem[] = [
    ...board.listed.map((project) => ({
      slug: project.slug,
      label: project.name[locale],
      tier: project.tier.toUpperCase(),
      url: project.url,
      hay: [project.slug, project.name.ko, project.name.en, ...project.stack]
        .join(" ")
        .toLowerCase(),
    })),
    ...board.lab.map((item) => ({
      slug: item.slug,
      label: item.slug,
      tier: "LAB",
      url: item.url,
      hay: `${item.slug} ${item.framework}`.toLowerCase(),
    })),
  ];

  return (
    <>
      <TopBar
        locale={locale}
        tally={board.listed.length + board.lab.length}
        syncedAt={board.syncedAt}
        items={paletteItems}
      />

      <main className="wrap">
        <section className="hero">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>
              {copy.headline.first}
              <br />
              <em>{copy.headline.accent}</em>
              {copy.headline.rest}
            </h1>
            <p className="lede">{copy.lede}</p>
            <div className="hero__links">
              <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                {copy.github}
              </a>
              <a href={`mailto:${MAIL}`}>{copy.mail}</a>
            </div>
          </div>

          <Instrument
            locale={locale}
            source={board.source}
            scope={process.env.VERCEL_TEAM_ID ? "team" : "hobby"}
            listed={board.listed.length}
            lab={board.lab.length}
            syncedAt={board.syncedAt}
          />
        </section>

        {board.degraded ? (
          <p className="notice">
            <b>NOTICE</b>
            <span>
              {copy.degraded} — {board.degraded}
            </span>
          </p>
        ) : null}

        <Board listed={board.listed} locale={locale} />

        <Lab items={board.lab} locale={locale} now={board.now} />
      </main>

      <footer>
        <div className="foot__in">
          <span>{copy.footer}</span>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">
            {GITHUB.replace("https://", "")}
          </a>
          <span className="right">{MAIL}</span>
        </div>
      </footer>
    </>
  );
}
