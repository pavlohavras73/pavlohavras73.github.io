"use client";
import { Reveal } from "@/lib/motion/Reveal";
import { GLYPHS, Scramble } from "@/lib/motion/Scramble";
import s from "./fpv.module.css";

/** Section title: a skewed wipe, then the text decodes out of block glyphs. */
export function Title({ id, text }: { id: string; text: string }) {
  return (
    <Reveal variant="glitch">
      <h2 id={id} className={s.h2}>
        <Scramble text={text} glyphs={GLYPHS.block} duration={900} />
      </h2>
    </Reveal>
  );
}

/** Hazard tape, the same as on the market's barriers in the game. */
export function Tape() {
  return <div className={s.tape} aria-hidden="true" />;
}
