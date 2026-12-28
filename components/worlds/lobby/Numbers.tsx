import { lobby } from "@/content";
import s from "./lobby.module.css";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const dateLabel = (iso?: string) =>
  iso
    ? new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

/**
 * Sections 6 & 7: Numbers big in one full-width line across the screen (no cards),
 * followed by a compact stack line and a full-bleed closing link filling the last third.
 */
export function Numbers() {
  const measured = dateLabel(lobby.stats[0]?.measuredAt);

  return (
    <>
      <section aria-label="Lobby.gg numbers and stack" className={s.statsSection}>
        <dl className={s.statsLine}>
          {lobby.stats.map((st) => {
            const isCode = st.label.startsWith("lines");
            return (
              <div
                key={st.label}
                className={s.statItem}
                data-tier={isCode ? "code" : "primary"}
              >
                <dd className={isCode ? s.statValueCode : s.statValue}>{fmt(st.value)}</dd>
                <dt className={s.statLabel}>
                  {st.label}
                  {st.note ? <span className={s.statNote}> ({st.note})</span> : null}
                </dt>
              </div>
            );
          })}
        </dl>

        <div className={s.stackRow}>
          <p className={s.stackValues}>{lobby.stack.join(" · ")}</p>

          <div className={s.stackMeta}>
            {measured ? <span className={s.measured}>Measured {measured}</span> : null}
            <a
              href={lobby.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={s.repoLink}
            >
              Source on GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section aria-label="Play Lobby.gg" className={s.endSection}>
        <p className={s.endLine}>{lobby.end.line}</p>
        <a
          href={lobby.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={s.endLink}
        >
          <span>{lobby.end.cta}</span>
          <span className={s.endArrow} aria-hidden="true">↗</span>
        </a>
      </section>
    </>
  );
}
