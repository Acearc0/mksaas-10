import React from 'react';
import { Image } from '@/components/ui/image';
import EditionPlaque from '@client/src/components/store/EditionPlaque';
import { STORE_IMAGES } from '@client/src/lib/store-constants';

const HeritageHero: React.FC = () => {
  return (
    <section
      className="relative isolate overflow-hidden bg-gallery text-gallery-foreground"
      aria-labelledby="heritage-hero-title"
    >
      <div className="absolute inset-0 -z-10">
        <Image
          src={STORE_IMAGES.strawMacro}
          alt="Macro view of golden wheat-straw fibres catching warm evening light"
          sizes="100vw"
          loading="eager"
          className="h-full w-full object-cover object-center"
        />
        <div className="gallery-vignette absolute inset-0" />
        <div className="absolute inset-0 bg-gallery/45" />
      </div>

      <div className="mx-auto flex w-full max-w-[1280px] flex-col justify-center px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-20 lg:min-h-[62vh] lg:px-12 lg:pb-24 lg:pt-28">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end lg:gap-12">
          <div className="max-w-3xl">
            <p className="rise flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-wheat">
              <span className="h-px w-6 bg-wheat" aria-hidden="true" />
              The Craft
            </p>
            <h1
              id="heritage-hero-title"
              className="rise font-display mt-4 text-[clamp(2.5rem,7vw,5.75rem)] font-medium leading-[0.95] tracking-[-0.03em] text-gallery-foreground sm:mt-5"
              style={{ animationDelay: '80ms' }}
            >
              From field to frame.
            </h1>
            <p
              className="rise mt-4 max-w-xl text-sm leading-relaxed text-gallery-foreground/75 sm:mt-5 sm:text-base lg:text-lg"
              style={{ animationDelay: '160ms' }}
            >
              Mai Gan Hua — the Chinese art of painting with wheat straw. For more than two thousand
              years, artisans have turned the golden stalks of the harvest into images of cranes,
              peonies and mountains, without a drop of paint.
            </p>
          </div>

          <div className="rise lg:justify-self-end" style={{ animationDelay: '240ms' }}>
            <EditionPlaque
              tone="dark"
              index="The Craft · Mai Gan Hua"
              title="From field to frame"
              meta="Kaifeng, Henan · National Intangible Cultural Heritage, 2008"
              className="max-w-[280px]"
            />
          </div>
        </div>
      </div>

      <div className="straw-rule absolute inset-x-0 bottom-0" />
    </section>
  );
};

export default HeritageHero;
