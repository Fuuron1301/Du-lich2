'use client';

import {useCallback, useEffect, useState} from 'react';
import Image from 'next/image';
import {ChevronLeft, ChevronRight, X, ZoomIn} from 'lucide-react';

type Slide = {
  id: string;
  url: string;
  alt: string;
};

export function ImageGallery({images, priorityFirst = true}: {images: Slide[]; priorityFirst?: boolean}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const total = images.length;
  const active = images[activeIndex];

  const goNext = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowRight') goNext();
      if (event.key === 'ArrowLeft') goPrev();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, goNext, goPrev]);

  if (!active) {
    return <div className="aspect-[4/3] w-full rounded-[2rem] bg-cyan-50" aria-hidden />;
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] bg-cyan-50 shadow-soft">
        <Image
          key={active.id}
          src={active.url}
          alt={active.alt}
          fill
          priority={priorityFirst && activeIndex === 0}
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur transition hover:bg-slate-950"
          aria-label="Open lightbox"
        >
          <ZoomIn className="size-4" /> {activeIndex + 1}/{total}
        </button>
        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white"
              aria-label="Previous image"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white"
              aria-label="Next image"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        ) : null}
      </div>
      {total > 1 ? (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`relative block aspect-square w-full overflow-hidden rounded-2xl border-2 transition ${
                  index === activeIndex ? 'border-brand-600 ring-2 ring-brand-200' : 'border-transparent opacity-80 hover:opacity-100'
                }`}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === activeIndex}
              >
                <Image src={image.url} alt={image.alt} fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/95 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setLightboxOpen(false);
            }}
            className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Close lightbox"
          >
            <X className="size-5" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goPrev();
            }}
            className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Previous image"
          >
            <ChevronLeft className="size-6" />
          </button>
          <div
            className="relative h-[80vh] w-[90vw] max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image src={active.url} alt={active.alt} fill sizes="90vw" className="object-contain" />
            <p className="absolute inset-x-0 bottom-2 text-center text-sm font-semibold text-white/80">
              {active.alt} · {activeIndex + 1}/{total}
            </p>
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goNext();
            }}
            className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Next image"
          >
            <ChevronRight className="size-6" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
