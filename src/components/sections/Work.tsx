import { projects } from '../../content/site';
import { ArrowSwap } from '../ui/Button';
import { Chips, Points, Reveal, Section } from './Section';

export function Work({ n }: { n: number }) {
  return (
    <Section id="work" n={n} label="Work" hi="काम" tone="dark" note="things i've shipped.">
      <ol className="divide-y-[1.5px] divide-ash/25">
        {projects.map((p, i) => {
          const num = String(i + 1).padStart(2, '0');
          return (
            <li key={p.name} className="group relative overflow-hidden py-12 lg:py-16">
              {/* giant outlined numeral behind the row; brightens on hover */}
              <span
                className="ghost-num display pointer-events-none absolute -right-[2%] top-1/2 hidden -translate-y-1/2 select-none text-[clamp(10rem,24vw,22rem)] leading-none lg:block"
                aria-hidden="true"
              >
                {num}
              </span>
              <Reveal className="relative grid gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-5">
                  <p className="label-mono mb-3 text-ash">Project {num}</p>
                  <h3
                    className="misprint display mb-4 text-[clamp(3rem,7vw,6.5rem)] text-tattoo"
                    style={{ ['--misprint' as string]: 'var(--color-ivory)' }}
                  >
                    {p.name}
                  </h3>
                  {p.award && <p className="label-mono mb-4 text-tattoo">★ {p.award}</p>}
                  <p className="marker mb-6 max-w-[26rem]" style={{ color: 'var(--color-ivory)' }}>
                    {p.tagline}
                  </p>
                  {p.link && (
                    <a
                      href={p.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/btn btn btn-primary"
                      data-cursor-label={p.link.label.toUpperCase()}
                      style={{ ['--btn-shadow' as string]: 'var(--color-ivory)' }}
                    >
                      <span>{p.link.label}</span>
                      <span className="transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5">
                        <ArrowSwap diag />
                      </span>
                      <span className="sr-only"> {p.name} (opens in a new tab)</span>
                    </a>
                  )}
                </div>
                <div className="lg:col-span-7">
                  <div className="mb-8 text-[1.05rem] text-ivory/90">
                    <Points items={p.points} bullet="text-tattoo" />
                  </div>
                  <p className="label-mono mb-3 text-ash">Tech stack</p>
                  <Chips items={p.stack} className="text-ivory" ink="var(--color-char)" />
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
