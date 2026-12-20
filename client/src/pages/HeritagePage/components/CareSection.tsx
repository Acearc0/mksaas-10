import React from 'react';
import { Ban, Brush, Droplets, Ruler, ShieldCheck, Sun, type LucideIcon } from 'lucide-react';

interface CareItem {
  icon: LucideIcon;
  title: string;
  body: string;
}

const CARE_ITEMS: CareItem[] = [
  {
    icon: Sun,
    title: 'Avoid direct sunlight',
    body: 'Keep the piece away from south-facing windows and strong lamps. Ultraviolet light will slowly fade natural dyes over the years.',
  },
  {
    icon: Droplets,
    title: 'Keep it dry',
    body: 'Do not hang in bathrooms, kitchens or on damp exterior walls. Wheat expands and contracts with humidity, and moisture can lift the inlay.',
  },
  {
    icon: Brush,
    title: 'Dust with a dry soft brush',
    body: 'Once a season, brush lightly along the direction of the straw with a soft goat-hair brush or dry microfibre cloth. Never rub or press.',
  },
  {
    icon: Ban,
    title: 'No water, no cleaners',
    body: 'Never spray, wipe or clean with solvents or household cleaners. They can dull the natural sheen and stain the straw.',
  },
  {
    icon: ShieldCheck,
    title: 'Framed behind museum glass',
    body: 'The glazing shields the raised inlay from dust and fingerprints. Leave it in place, and do not touch the straw surface directly.',
  },
  {
    icon: Ruler,
    title: 'Hang at eye level',
    body: 'Centre the work about 150 cm from the floor, using two hooks rated for 3–5 kg. Let it sit a few centimetres off the wall and lift it only by the frame edges.',
  },
];

const CareSection: React.FC = () => {
  return (
    <section
      id="care"
      className="scroll-mt-28 border-t border-border bg-background py-16 sm:py-24 lg:py-28"
      aria-labelledby="care-title"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-wheat-deep">
            <span className="h-px w-6 bg-wheat" aria-hidden="true" />
            Care &amp; Hanging
          </p>
          <h2
            id="care-title"
            className="font-display mt-3 text-3xl font-medium leading-tight sm:text-4xl lg:text-[44px]"
          >
            A quiet corner, kept well.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Wheat straw is a natural material. Treated gently, a framed piece will keep its lustre
            for generations — a few simple habits are all it asks.
          </p>
        </div>

        <div className="mt-10 grid gap-x-8 gap-y-8 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
          {CARE_ITEMS.map((item: CareItem) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="border-t border-border pt-5">
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-accent text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-3 text-xl font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 border-l-2 border-wheat bg-accent/50 py-4 pl-5 pr-5 text-sm leading-relaxed text-foreground sm:pl-6">
          <span className="font-medium">Hanging tip · </span>
          Hold the frame at both sides when lifting it onto the hooks, and let the piece settle
          against the wall for a minute before stepping back. Avoid hanging above a working
          fireplace or radiator, where heat and soot do the most damage.
        </div>
      </div>
    </section>
  );
};

export default CareSection;
