import { fpv } from "@/content";
import { Title } from "./Kit";
import s from "./build.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");

/** The district as one big sentence, then the code behind it. Measured, dated in content/fpv.ts. */
export function Build() {
  const { code, district } = fpv;
  const total = code.parts.reduce((a, p) => a + p.v, 0);
  return (
    <section aria-labelledby="build-h" className={s.build}>
      <p className={s.district}>
        {district.map((d) => <span key={d.k}><b>{d.v}</b> {d.k} </span>)}
      </p>
      <div className={s.code}>
        <Title id="build-h" text={code.title} />
        <div>
          <p className={s.total}>{fmt(total)} lines of code in the project. A bit under half of that is Python that builds the models and maps.</p>
          <ul className={s.strip}>
            {code.parts.map((p) => (
              <li key={p.k} style={{ ["--w" as string]: p.v }}><i aria-hidden="true" /><b>{fmt(p.v)}</b> {p.k}</li>
            ))}
          </ul>
          <dl className={s.facts}>
            {code.facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}
          </dl>
          <p className={s.measured}>Measured on 27 December 2026.</p>
        </div>
      </div>
    </section>
  );
}
