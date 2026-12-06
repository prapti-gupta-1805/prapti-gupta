import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_INK } from '../motion';

export type Tone = 'paper' | 'aged' | 'dark' | 'red';

const surface: Record<Tone, string> = {
  paper: 'paper text-char',
  aged: 'paper-aged text-char',
  dark: 'surface-dark',
  red: 'bg-blood text-ivory',
};

const inView = { once: true, margin: '0px 0px -12% 0px' } as const;

/** Heading letters roll up out of a slot as the section scrolls in. */
function RollUp({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className="inline-flex overflow-hidden pb-[0.04em] pt-[0.06em]"
      aria-hidden="true"
      initial="hide"
      whileInView="show"
      viewport={inView}
    >
      {[...text].map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{ hide: reduced ? {} : { y: '110%', rotate: 5 }, show: { y: '0%', rotate: 0 } }}
          transition={{ delay: i * 0.045, duration: 0.85, ease: EASE_INK }}
        >
          {ch}
        </motion.span>
      ))}
    </motion.span>
  );
}

/** Shared frame: poster number + Devanagari label, giant heading, then content. */
export function Section({
  id,
  n,
  label,
  hi,
  tone,
  note,
  children,
}: {
  id: string;
  n: number;
  label: string;
  hi: string;
  tone: Tone;
  /** marker-pen aside next to the heading */
  note?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      data-surface={tone === 'dark' ? 'dark' : tone === 'red' ? 'red' : undefined}
      className={`${surface[tone]} relative border-t-[1.5px] border-char px-[var(--gutter)] py-20 lg:py-28`}
    >
      <div className="mb-10 flex items-center gap-3 lg:mb-14">
        <p className="label-mono flex items-center gap-2 whitespace-nowrap opacity-80">
          {String(n).padStart(2, '0')} /{' '}
          <span lang="hi" className="font-deva text-[clamp(1.35rem,2vw,1.8rem)] normal-case leading-none tracking-normal">
            {hi}
          </span>
        </p>
        <motion.span
          className="rule-perf h-[1.5px] flex-1 origin-left opacity-50"
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={inView}
          transition={{ duration: 1.2, ease: EASE_INK }}
        />
      </div>
      <div className="relative mb-12 lg:mb-16">
        <h2 id={`${id}-h`} className="display ink-erode text-[clamp(4rem,13vw,12rem)]" aria-label={label}>
          <RollUp text={label} />
        </h2>
        {note && (
          <motion.p
            className="marker absolute -bottom-6 left-[0.2em] lg:bottom-[18%] lg:left-auto lg:right-0"
            style={{ color: 'inherit' }}
            initial={{ opacity: 0, scale: 1.6, rotate: -14 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -4 }}
            viewport={inView}
            transition={{ delay: 0.25 + label.length * 0.045, type: 'spring', stiffness: 420, damping: 18 }}
          >
            {note}
          </motion.p>
        )}
      </div>
      {children}
    </section>
  );
}

/** Fade-up on first scroll into view. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ delay, duration: 0.8, ease: EASE_INK }}
    >
      {children}
    </motion.div>
  );
}

/** Mono tags for tech names: pop in one after another, ink-fill on hover. `ink` is the text colour when filled. */
export function Chips({ items, className = '', ink = 'var(--color-ivory)' }: { items: readonly string[]; className?: string; ink?: string }) {
  return (
    <motion.ul
      className={`flex flex-wrap gap-2 ${className}`}
      aria-label="Tech stack"
      initial="hide"
      whileInView="show"
      viewport={{ once: true }}
      variants={{ hide: {}, show: { transition: { staggerChildren: 0.04 } } }}
      style={{ ['--chip-ink' as string]: ink }}
    >
      {items.map((t) => (
        <motion.li
          key={t}
          className="chip label-mono border-[1.5px] border-current px-2 py-1 leading-none"
          variants={{ hide: { opacity: 0, y: 8, rotate: -4 }, show: { opacity: 1, y: 0, rotate: 0 } }}
          transition={{ type: 'spring', stiffness: 500, damping: 24 }}
        >
          <span>{t}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

/** Ink bullet list. */
export function Points({ items, bullet = 'text-blood' }: { items: readonly string[]; bullet?: string }) {
  return (
    <ul className="space-y-3">
      {items.map((p) => (
        <li key={p} className="flex gap-3 leading-[1.6]">
          <span className={`mt-[0.15em] shrink-0 font-mono ${bullet}`} aria-hidden="true">
            —
          </span>
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}
