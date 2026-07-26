import { COPY } from "@/lib/i18n";
import type { Listed, Locale } from "@/lib/types";

function Panel({ project, locale, index }: { project: Listed; locale: Locale; index: number }) {
  const lead = project.featured && index === 0;

  return (
    <a
      className={lead ? "panel panel--lead" : "panel"}
      style={{ "--i": index } as React.CSSProperties}
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="panel__top">
        <span className="panel__slug">{project.slug}</span>
        <span className={project.tier === "beta" ? "tier tier--beta" : "tier"}>
          {project.tier.toUpperCase()}
        </span>
      </div>

      <h3 className="panel__name">{project.name[locale]}</h3>

      {project.tagline[locale] ? <p className="panel__tag">{project.tagline[locale]}</p> : null}

      {project.stack.length > 0 ? (
        <ul className="panel__stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}

      <div className="panel__foot">
        <span className={`state state--${project.state.toLowerCase()}`}>
          <i />
          {project.state}
        </span>
        <span>{project.host}</span>
        <span className="panel__go">→</span>
      </div>
    </a>
  );
}

export function Board({ listed, locale }: { listed: Listed[]; locale: Locale }) {
  const copy = COPY[locale];
  const lead = listed[0]?.featured ? 1 : 0;

  // The lead panel spans the full row, so an odd number of the rest leaves a
  // hole in the board. Fill it with the rule for getting listed.
  const needsGhost = lead > 0 && (listed.length - lead) % 2 === 1;

  return (
    <section className="board">
      <div className="sec-head">
        <h2>{copy.projects}</h2>
        <span className="sec-head__note">{copy.projectsNote}</span>
        <span className="sec-head__n">{String(listed.length).padStart(2, "0")}</span>
      </div>

      {listed.length === 0 ? (
        <p className="board__empty">{copy.emptyBoard}</p>
      ) : (
        <div className="grid">
          {listed.map((project, index) => (
            <Panel key={project.slug} project={project} locale={locale} index={index} />
          ))}

          {needsGhost ? (
            <div className="panel panel--ghost" style={{ "--i": listed.length } as React.CSSProperties}>
              <p>
                {copy.ghost[0]}
                <code>public/hub.json</code>
                {copy.ghost[1]}
              </p>
            </div>
          ) : null}
        </div>
      )}

      <span className="board__sweep" aria-hidden="true" />
    </section>
  );
}
