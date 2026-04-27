import {getTranslations} from 'next-intl/server';
import {TourForm} from '@/components/admin/tour-form';
import type {Locale} from '@/i18n/routing';

export default async function AdminNewTourPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  return (
    <div>
      <h1 className="text-3xl font-black text-slate-950">{t('createTour')}</h1>
      <p className="mt-2 text-slate-600">{t('formIntro')}</p>
      <div className="mt-8">
        <TourForm locale={params.locale} mode="create" />
      </div>
    </div>
  );
}
