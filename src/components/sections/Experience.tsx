import { experience } from '../../content/site';
import { Chips, Points, Reveal, Section } from './Section';

export function Experience({ n }: { n: number }) {
  return (
    <Section id="experience" n={n} label="Experience" hi="अनुभव" tone="paper" note="where i've worked.">
      <ol className="border-t-[1.5px] border-char">
        {experience.map((e) => (
          <li key={e.org} className="sweep group border-b-[1.5px] border-char py-10 lg:py-12">
            <Reveal className="grid gap-6 lg:grid-cols-12 lg:gap-10">
              <p className="label-mono flex items-center gap-2 text-blood lg:col-span-3 lg:items-start lg:pt-3">
                <span
                  className="inline-block h-2 w-2 shrink-0 scale-0 rounded-full bg-blood transition-transform duration-300 group-hover:scale-100 lg:mt-[0.3em]"
                  aria-hidden="true"
                />
                <span className="-ml-4 transition-[margin] duration-300 group-hover:ml-0">{e.dates ?? 'Freelance'}</span>
              </p>
              <div className="nudge lg:col-span-4">
                <h3 className="display text-[clamp(2.2rem,4vw,3.6rem)] transition-colors duration-300 group-hover:text-blood">{e.role}</h3>
                <p className="mt-2 text-[1.1rem] italic text-ash-ink">{e.org}</p>
              </div>
              <div className="lg:col-span-5 lg:pt-2">
                <Points items={e.points} />
                {e.stack && <Chips items={e.stack} className="mt-5" />}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
