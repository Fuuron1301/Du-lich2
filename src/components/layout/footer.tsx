import {getTranslations} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';

export async function Footer({locale}: {locale: Locale}) {
  const t = await getTranslations({locale});

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-slate-600 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="text-lg font-black text-slate-950">{t('brand.name')}</p>
          <p className="mt-2">{t('brand.tagline')}</p>
        </div>
        <div>
          <p className="font-bold text-slate-950">Cloudflare CDN ready</p>
          <p className="mt-2">Optimized cache headers, lazy images and SSR pages for search visibility.</p>
        </div>
        <div>
          <p className="font-bold text-slate-950">{t('common.originalWork')}</p>
          <p className="mt-2">No copied copyrighted images, layout assets or third-party marketing text.</p>
        </div>
      </div>
    </footer>
  );
}
