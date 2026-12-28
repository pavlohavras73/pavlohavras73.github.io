"use client";
import { ViewTransition } from "react";
import { webNote, webPage, worlds } from "@/content";
import { portalName } from "@/lib/portal";
import { SprayWall } from "./SprayWall";
import s from "./web.module.css";

const names = portalName("web");

/** A tape band that runs forever. Duplicated content so the loop is seamless. */
export function Tape({ items, tone = "lime", angle = -3, reverse = false }: { items: string[]; tone?: "lime" | "black" | "orange"; angle?: number; reverse?: boolean }) {
  const row = items.map((t) => `${t}`);
  return (
    <div className={s.tape} data-tone={tone} style={{ ["--angle" as string]: `${angle}deg` }} aria-hidden="true">
      <div className={s.tapeTrack} data-reverse={reverse ? "1" : ""}>
        {[0, 1].map((k) => (
          <span key={k}>{row.map((t, i) => <b key={i}>{t}<i>{"///"}</i></b>)}</span>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <ViewTransition name={names.frame} share="morph" default="none">
      <section className={s.hero} aria-labelledby="web-h">
        <div className={s.dots} aria-hidden="true" />
        <SprayWall className={s.spray} />
        <div className={s.heroInner}>
          <p className={s.kicker}>{webPage.kicker}</p>
          <ViewTransition name={names.title} share="morph" default="none">
            <h1 id="web-h" className={s.title} aria-label={worlds.web.title}>
              <span className={s.titleLine} data-text="WEB" aria-hidden="true">WEB</span>
              <span className={s.titleLine} data-text="SHOWCASE" aria-hidden="true">SHOWCASE</span>
            </h1>
          </ViewTransition>
          <p className={s.lead}>{worlds.web.tagline} <span className="text-muted">{webNote}</span></p>
          <span className={s.sticker} aria-hidden="true"><em>{webPage.sticker}</em><small>7 drops</small></span>
        </div>
        <div className={s.tapes}>
          <Tape items={webPage.tape} tone="lime" angle={-4} />
          <Tape items={webPage.tape} tone="black" angle={3} reverse />
        </div>
      </section>
    </ViewTransition>
  );
}
