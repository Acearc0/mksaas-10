import React from 'react';

interface TimelineEntry {
  period: string;
  title: string;
  body: string;
}

const TIMELINE: TimelineEntry[] = [
  {
    period: 'Han dynasty · 202 BC – AD 220',
    title: 'Origins in the wheat heartland',
    body: 'In the wheat-growing plains of the Central Plains, early artisans pressed and cut straw to decorate ritual vessels and tomb objects. The first pieces were simple — a sheaf, a bird, a geometric border — but the idea was already there: the harvest could carry an image.',
  },
  {
    period: 'Tang & Song dynasties · 618 – 1279',
    title: 'Refinement at court',
    body: 'Court workshops and literati patrons prized straw marquetry for its silk-like sheen. Splitting, dyeing and fine inlay reached a new level of delicacy, and Kaifeng — capital of the Northern Song — became a centre of the art.',
  },
  {
    period: 'Ming & Qing dynasties · 1368 – 1912',
    title: 'A craft carried by families',
    body: 'Works moved into temples, ancestral halls and the homes of scholars. Techniques passed from master to apprentice within families, and distinct regional styles began to take shape along the Yellow River.',
  },
  {
    period: '2008',
    title: 'National Intangible Cultural Heritage',
    body: 'Mai Gan Hua was inscribed on China\u2019s National List of Intangible Cultural Heritage, recognising it as a living tradition to be protected and passed on. The listing brought new attention, new students and new responsibility.',
  },
  {
    period: 'Today · Kaifeng atelier',
    title: 'A living tradition, made for today',
    body: 'Our atelier continues the craft in Kaifeng. Senior artisans work beside a younger generation, creating limited editions for contemporary interiors while keeping every stage — from harvest to inlay — by hand.',
  },
];

const HistoryTimeline: React.FC = () => {
  return (
    <section
      className="border-y border-border bg-muted/50 py-16 sm:py-24 lg:py-28"
      aria-labelledby="history-title"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-wheat-deep">
            <span className="h-px w-6 bg-wheat" aria-hidden="true" />
            History
          </p>
          <h2
            id="history-title"
            className="font-display mt-3 text-3xl font-medium leading-tight sm:text-4xl lg:text-[44px]"
          >
            Two thousand years, passed hand to hand.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            The story of Mai Gan Hua runs alongside the wheat itself — sown in the Yellow River
            plains, gathered each spring, and kept alive by the people who work it.
          </p>
        </div>

        <ol className="relative mt-12 space-y-10 border-l border-border pl-6 sm:mt-14 sm:space-y-12 sm:pl-8">
          {TIMELINE.map((entry: TimelineEntry) => (
            <li key={entry.period} className="relative">
              <span
                className="absolute -left-[30px] top-1.5 size-3 rounded-full border-2 border-wheat-deep bg-background sm:-left-[38px]"
                aria-hidden="true"
              />
              <p className="tnum text-[11px] uppercase tracking-[0.18em] text-wheat-deep">
                {entry.period}
              </p>
              <h3 className="font-display mt-2 text-2xl font-medium leading-tight text-foreground sm:text-[28px]">
                {entry.title}
              </h3>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {entry.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HistoryTimeline;
