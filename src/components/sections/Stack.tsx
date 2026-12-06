import { Fragment } from 'react';
import { skills } from '../../content/site';
import { Reveal, Section } from './Section';

export function Stack({ n }: { n: number }) {
  return (
    <Section id="stack" n={n} label="Stack" hi="औज़ार" tone="red" note="the toolbox.">
      <dl className="border-t-[1.5px] border-ivory/60" style={{ ['--sweep' as string]: 'rgb(23 22 21 / 0.1)' }}>
        {skills.map((s, i) => (
          <Reveal
            key={s.group}
            delay={i * 0.05}
            className="sweep group grid gap-3 border-b-[1.5px] border-ivory/60 py-6 lg:grid-cols-12 lg:gap-10 lg:py-8"
          >
            <dt className="label-mono nudge lg:col-span-3 lg:pt-3">{s.group}</dt>
            <dd className="display text-[clamp(2rem,4.6vw,4.4rem)] lg:col-span-9" style={{ lineHeight: 1.1 }}>
              {s.items.map((it, j) => (
                <Fragment key={it}>
                  <span className="whitespace-nowrap">
                    <span className="lift">{it}</span>
                    {j < s.items.length - 1 && (
                      <span className="text-char" aria-hidden="true">
                        {' /'}
                      </span>
                    )}
                  </span>{' '}
                </Fragment>
              ))}
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}
