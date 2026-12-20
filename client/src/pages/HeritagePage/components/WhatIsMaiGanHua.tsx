import React from 'react';
import { Image } from '@/components/ui/image';
import EditionPlaque from '@client/src/components/store/EditionPlaque';
import { STORE_IMAGES } from '@client/src/lib/store-constants';

interface Distinction {
  title: string;
  body: string;
}

const DISTINCTIONS: Distinction[] = [
  {
    title: 'Not a painting',
    body: 'No pigment is mixed or brushed on. The image is built entirely from straw — the material is the colour.',
  },
  {
    title: 'Not embroidery',
    body: 'There is no thread, no stitch and no fabric ground. Every line is a solid strip of plant, cut to shape and laid flat.',
  },
  {
    title: 'Not a print',
    body: 'Each work is made once by hand. No two stalks, and no two numbered editions, are ever identical.',
  },
];

const WhatIsMaiGanHua: React.FC = () => {
  return (
    <section className="bg-background py-16 sm:py-24 lg:py-28" aria-labelledby="what-is-title">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-wheat-deep">
              <span className="h-px w-6 bg-wheat" aria-hidden="true" />
              What is Mai Gan Hua?
            </p>
            <h2
              id="what-is-title"
              className="font-display mt-3 max-w-xl text-3xl font-medium leading-tight sm:text-4xl lg:text-[44px]"
            >
              Paint made from the harvest.
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                <span className="font-medium text-foreground">
                  Mai Gan Hua — literally &ldquo;wheat-straw painting&rdquo;
                </span>{' '}
                — is a traditional Chinese folk art in which the stalks of wheat are transformed
                into pictorial images. The material is not a surface for paint: it is the paint
                itself.
              </p>
              <p>
                Only the upper sections of ripe wheat stalks are used. They are cleaned, steamed,
                split into hair-thin ribbons, dyed in natural colours, flattened and burnished until
                they gleam, then cut and inlaid onto a prepared panel with tweezers and a fine
                blade.
              </p>
              <p>
                The golden lustre comes from the straw itself — a natural waxy layer on the stalk
                that catches light at different angles, so the image shifts gently as you move past
                it. No pigment, foil or varnish is applied on top.
              </p>
              <p>
                Unlike a painting, nothing is mixed on a palette. Unlike embroidery, there is no
                thread and no stitch. Every line is a solid strip of plant, cut to shape and laid
                flat — which gives Mai Gan Hua its crisp edges and its quiet, architectural depth.
              </p>
            </div>

            <dl className="mt-8 grid gap-5 border-t border-border pt-6 sm:grid-cols-3 sm:gap-6">
              {DISTINCTIONS.map((item: Distinction) => (
                <div key={item.title}>
                  <dt className="font-display text-lg font-medium text-foreground">{item.title}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="lg:sticky lg:top-32">
            <div className="relative">
              <div className="overflow-hidden rounded-sm border border-border">
                <Image
                  src={STORE_IMAGES.craftHands}
                  alt="Artisan hands inlaying golden wheat-straw strips onto a panel"
                  sizes="(max-width: 1024px) 100vw, 44vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <EditionPlaque
                index="Detail · Hand inlay"
                title="Tweezers, blade, starch paste"
                meta="One strip at a time, on a prepared board"
                className="absolute bottom-4 left-4 hidden max-w-[250px] sm:block"
              />
            </div>
            <figcaption className="mt-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              <span className="h-px w-5 bg-wheat" aria-hidden="true" />
              Kaifeng atelier · inlay in progress
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

export default WhatIsMaiGanHua;
