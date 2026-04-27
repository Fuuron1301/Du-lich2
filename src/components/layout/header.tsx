import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {localeLabels, locales, type Locale} from '@/i18n/routing';

export async function Header({locale}: {locale: Locale}) {
  const t = await getTranslations({locale});

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" locale={locale} className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-brand-600 font-black text-white">BV</span>
          <span>
            <span className="block text-lg font-black text-slate-950">{t('brand.name')}</span>
            <span className="hidden text-xs text-slate-500 sm:block">{t('brand.tagline')}</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-700 md:flex">
          <Link href="/" locale={locale}>{t('nav.home')}</Link>
          <Link href="/tours" locale={locale}>{t('nav.tours')}</Link>
          <Link href="/checkout" locale={locale}>{t('nav.checkout')}</Link>
          <Link href="/admin" locale={locale}>{t('nav.admin')}</Link>
        </nav>
        <div className="flex items-center gap-2">
          {locales.map((item) => (
            <Link key={item} href="/" locale={item} className={item === locale ? 'text-sm font-bold text-brand-700' : 'text-sm text-slate-500'}>
              {localeLabels[item]}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
