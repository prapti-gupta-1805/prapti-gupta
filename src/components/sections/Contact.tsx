import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { site } from '../../content/site';
import { ArrowSwap } from '../ui/Button';
import { Reveal, Section } from './Section';

/** Rubber-stamp button that copies the email and flashes a marker note. */
function CopyStamp({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
    } catch {
      window.location.href = `mailto:${text}`;
    }
  };
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={copy}
        data-cursor-label="COPY"
        className="stamp-btn label-mono rotate-[-4deg] border-[1.5px] border-tattoo px-3 py-2 text-tattoo"
      >
        {done ? 'Copied ✓' : 'Copy email'}
      </button>
      <span role="status" className="sr-only">
        {done ? 'Email address copied' : ''}
      </span>
      <AnimatePresence>
        {done && (
          <motion.span
            aria-hidden="true"
            className="marker pointer-events-none absolute left-[calc(100%+0.75rem)] top-1/2 whitespace-nowrap"
            style={{ color: 'var(--color-ivory)' }}
            initial={{ opacity: 0, scale: 1.5, rotate: -16, y: '-50%' }}
            animate={{ opacity: 1, scale: 1, rotate: -6, y: '-50%' }}
            exit={{ opacity: 0, y: '-80%', transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 450, damping: 16 }}
          >
            got it. talk soon!
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function Contact({ n }: { n: number }) {
  const l = site.links;
  const rows: { label: string; value: string; href: string; external?: boolean; download?: boolean; cursor: string }[] = [
    { label: 'Email', value: l.email, href: `mailto:${l.email}`, cursor: 'WRITE' },
    { label: 'LinkedIn', value: l.handles.linkedin, href: l.linkedin, external: true, cursor: 'OPEN' },
    { label: 'GitHub', value: l.handles.github, href: l.github, external: true, cursor: 'OPEN' },
    { label: 'LeetCode', value: l.handles.leetcode, href: l.leetcode, external: true, cursor: 'OPEN' },
    { label: 'Resume', value: 'Download PDF', href: l.resume, download: true, cursor: 'GET IT' },
  ];
  return (
    <Section id="contact" n={n} label="Contact" hi="संपर्क" tone="dark" note="say hi.">
      <Reveal className="mb-14">
        <a
          href={`mailto:${l.email}`}
          data-cursor-label="WRITE"
          className="group misprint display mb-6 inline-flex max-w-full items-center gap-4 break-all text-[clamp(1.9rem,6vw,5.5rem)] text-tattoo transition-colors hover:text-ivory"
          style={{ ['--misprint' as string]: 'var(--color-tattoo)' }}
        >
          {l.email}
          <span className="hidden h-[0.6em] w-[0.6em] shrink-0 transition-transform duration-500 group-hover:translate-x-2 sm:block">
            <ArrowSwap />
          </span>
        </a>
        <div>
          <CopyStamp text={l.email} />
        </div>
      </Reveal>
      <ul className="border-t-[1.5px] border-ash/40" style={{ ['--sweep' as string]: 'var(--color-tattoo)' }}>
        {rows.map((r) => (
          <li key={r.label} className="border-b-[1.5px] border-ash/40">
            <a
              href={r.href}
              data-cursor-label={r.cursor}
              className="sweep group grid grid-cols-[7rem_1fr_auto] items-center gap-4 py-5 transition-colors duration-300 hover:text-char focus-visible:text-char sm:grid-cols-[12rem_1fr_auto]"
              {...(r.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              {...(r.download ? { download: 'Prapti-Gupta-Resume.pdf' } : {})}
            >
              <span className="label-mono nudge text-ash transition-colors group-hover:text-char">{r.label}</span>
              <span className="nudge truncate text-[clamp(1.05rem,1.6vw,1.4rem)]">{r.value}</span>
              <span className="pr-2 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-125">
                <ArrowSwap diag={r.external} />
              </span>
              {r.external && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        ))}
      </ul>
      <p className="label-mono mt-16 flex flex-wrap justify-between gap-4 text-ash">
        <span>{site.volume}</span>
        <a href="#top" className="group inline-flex items-center gap-2 hover:text-tattoo" data-cursor-label="UP">
          Back to top
          <span className="inline-block transition-transform duration-500 group-hover:-translate-y-1">↑</span>
        </a>
        <span>
          {site.name.full} · {site.location.label}
        </span>
      </p>
    </Section>
  );
}
