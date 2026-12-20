import React from 'react';

interface ProcessStep {
  number: string;
  title: string;
  body: string;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Harvest',
    body: 'Ripe winter wheat is cut by hand in late spring, when the stalks have turned fully golden and dry. Only the upper, unbroken sections are kept — the longest and straightest strips.',
  },
  {
    number: '02',
    title: 'Select & clean',
    body: 'The stalks are sorted for colour, thickness and length, then brushed and rinsed to remove dust and field debris. Imperfect stems are set aside for practice pieces, never for an edition.',
  },
  {
    number: '03',
    title: 'Steam & split',
    body: 'The straw is steamed briefly to soften its fibres, then slit lengthwise with a fine blade and opened flat into a ribbon. A single stalk can yield four or five ribbons, each thin enough to glow in raking light.',
  },
  {
    number: '04',
    title: 'Natural dye',
    body: 'Ribbons are steeped in plant and mineral dyes — gardenia, onion skin, walnut husk, indigo, ochre — over gentle heat. The palette is muted and lightfast, and every batch is tested against a sample before it enters a piece.',
  },
  {
    number: '05',
    title: 'Flatten & burnish',
    body: 'Each ribbon is pressed and burnished with a smooth stone or bone tool until it lies flat and begins to shine. This is where the material\u2019s natural lustre is drawn to the surface.',
  },
  {
    number: '06',
    title: 'Sketch',
    body: 'The artist draws the composition on paper, then reverses it and transfers the outline onto the mounting board. A full-scale working drawing guides every strip that follows.',
  },
  {
    number: '07',
    title: 'Inlay',
    body: 'Using tweezers, a fine blade and a little starch paste, the artist cuts and lays each strip into place — strand by strand, layer over layer. Light, shadow and depth are built from the angle, width and direction of the straw itself.',
  },
  {
    number: '08',
    title: 'Press & frame',
    body: 'The finished panel is pressed flat for several days to set the inlay, then sealed against moisture and mounted in its frame. The work is inspected, signed, numbered and photographed before it leaves the atelier.',
  },
];

const ProcessSection: React.FC = () => {
  return (
    <section
      id="process"
      className="relative scroll-mt-28 overflow-hidden bg-gallery text-gallery-foreground"
      aria-labelledby="process-title"
    >
      <div className="straw-rule" />
      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-wheat">
            <span className="h-px w-6 bg-wheat" aria-hidden="true" />
            Process
          </p>
          <h2
            id="process-title"
            className="font-display mt-3 text-3xl font-medium leading-tight text-gallery-foreground sm:text-4xl lg:text-[44px]"
          >
            Eight stages at the bench.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-gallery-foreground/70 sm:text-base">
            A dozen hands-on stages carry a piece from field to frame. These eight are the heart of
            the work — patient, unhurried, and almost entirely done with the hands.
          </p>
        </div>

        <div className="straw-rule mt-10 opacity-60" />

        <ol className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:gap-x-16 lg:gap-y-12">
          {PROCESS_STEPS.map((step: ProcessStep) => (
            <li key={step.number} className="border-t border-gallery-foreground/15 pt-5">
              <div className="flex items-baseline gap-4">
                <span className="tnum text-xs text-wheat">{step.number}</span>
                <h3 className="font-display text-2xl font-medium leading-tight text-gallery-foreground">
                  {step.title}
                </h3>
              </div>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-gallery-foreground/70 sm:text-base">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ProcessSection;
