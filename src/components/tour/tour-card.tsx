import Image from 'next/image';
import {Star} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {formatMoney} from '@/lib/money';
import {getTourTranslation, type TourListItem} from '@/lib/tours';
import type {Locale} from '@/i18n/routing';

export async function TourCard({tour, locale}: {tour: TourListItem; locale: Locale}) {
  const t = await getTranslations({locale, namespace: 'tours'});
  const translation = getTourTranslation(tour, locale);
  const image = tour.images[0];

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[4/3] bg-cyan-50">
        {image ? <Image src={image.url} alt={image.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /> : null}
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand-700">{tour.destination}</div>
      </div>
      <div className="space-y-4 p-5">
        <div>
          <h3 className="line-clamp-2 text-xl font-black text-slate-950">{translation?.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{translation?.summary}</p>
        </div>
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span className="flex items-center gap-1 font-semibold text-amber-600"><Star className="size-4 fill-amber-400" /> {tour.rating.toFixed(1)} · {tour.reviewCount} {t('reviews')}</span>
          <span>{tour.availability.length} dates</span>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{t('from')}</p>
            <p className="text-2xl font-black text-brand-700">{formatMoney(tour.basePriceCents, tour.currency, locale)}</p>
            <p className="text-xs text-slate-500">{t('perPerson')}</p>
          </div>
          <Link href={`/tours/${tour.slug}`} locale={locale} className="rounded-full bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-700">
            {t('viewDetails')}
          </Link>
        </div>
      </div>
    </article>
  );
}
