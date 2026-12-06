import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { achievements, site } from '../../content/site';
import { useFinePointer } from '../../hooks/useMediaQuery';
import { Star } from '../Nav';
import { Reveal, Section } from './Section';

/** Counts up to a decimal value the first time it scrolls into view. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduced = useReducedMotion();
  const target = parseFloat(value);
  const places = value.split('.')[1]?.length ?? 0;
  const [shown, setShown] = useState(reduced ? value : (0).toFixed(places));
  useEffect(() => {
    if (!seen || reduced) return;
    const c = animate(0, target, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(v.toFixed(places)) });
    return () => c.stop();
  }, [seen, reduced, target, places]);
  return (
    <span ref={ref} aria-label={value} className="tabular-nums">
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

/** The education card leans toward the pointer, like a card picked up off the desk. */
function TiltCard({ children }: { children: React.ReactNode }) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 220, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 220, damping: 18 });
  const shadow = useTransform([rx, ry] as const, ([x, y]: number[]) => `${6 - y}px ${6 + x}px 0 var(--color-char)`);
  const on = fine && !reduced;
  const move = (e: PointerEvent<HTMLElement>) => {
    if (!on) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };
  return (
    <div style={{ perspective: 900 }} className="max-w-[34rem]">
      <motion.article
        className="relative border-[1.5px] border-char bg-ivory p-6 lg:rotate-[-0.6deg]"
        style={on ? { rotateX: rx, rotateY: ry, boxShadow: shadow } : { boxShadow: '6px 6px 0 var(--color-char)' }}
        onPointerMove={move}
        onPointerLeave={reset}
        aria-labelledby="edu-h"
      >
        {children}
      </motion.article>
    </div>
  );
}

export function About({ n }: { n: number }) {
  const ed = site.education;
  return (
    <Section id="about" n={n} label="About" hi="परिचय" tone="aged">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        {/* intro + education card */}
        <div className="lg:col-span-7">
          <Reveal>
            <p className="mb-10 max-w-[40rem] text-[clamp(1.25rem,1.6vw,1.6rem)] leading-[1.45]">{site.intro}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <TiltCard>
              <p className="label-mono mb-4 text-blood">Education</p>
              <h3 id="edu-h" className="display mb-1 text-[clamp(2.2rem,4vw,3.4rem)]">
                {ed.school}
              </h3>
              <p className="mb-5 italic">{ed.degree}</p>
              <dl className="label-mono grid grid-cols-3 gap-4 border-t-[1.5px] border-char pt-4">
                <div>
                  <dt className="text-ash-ink">Where</dt>
                  <dd>{ed.place}</dd>
                </div>
                <div>
                  <dt className="text-ash-ink">CGPA</dt>
                  <dd className="display text-[2rem] tracking-normal text-blood">
                    <CountUp value={ed.cgpa} />
                  </dd>
                </div>
                <div>
                  <dt className="text-ash-ink">Class of</dt>
                  <dd className="display text-[2rem] tracking-normal">{ed.graduation}</dd>
                </div>
              </dl>
            </TiltCard>
          </Reveal>
        </div>

        {/* achievements */}
        <div className="lg:col-span-5">
          <Reveal delay={0.15}>
            <h3 className="label-mono mb-5 text-blood">Wins</h3>
            <ul className="mb-12 border-t-[1.5px] border-char">
              {achievements.wins.map((w) => (
                <li key={w.event} className="sweep group flex items-start gap-4 border-b-[1.5px] border-char py-4">
                  <Star className="spin-on-hover mt-1.5 h-5 w-5 shrink-0 text-blood" />
                  <div className="nudge">
                    <p className="display text-[clamp(1.6rem,2.4vw,2.2rem)]">{w.event}</p>
                    <p className="label-mono text-ash-ink">
                      {w.title}
                      {'year' in w && w.year ? ` · ${w.year}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <h3 className="label-mono mb-5 text-blood">Research · {achievements.papers.length} papers authored</h3>
            <ul className="space-y-4">
              {achievements.papers.map((p, i) => (
                <li key={p} className="group flex gap-4">
                  <span className="display text-[1.6rem] leading-none text-blood transition-transform duration-500 group-hover:-rotate-6">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-[1.15rem] italic leading-snug">
                    <span className="ink-under">{p}</span>
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
