import type {ReactNode} from 'react';
import {getTranslations} from 'next-intl/server';
import {CalendarDays, LayoutDashboard, Receipt, Ship, Users} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {assertAdmin} from '@/lib/auth';
import type {Locale} from '@/i18n/routing';

const NAV = [
  {key: 'overview', href: '/admin', icon: LayoutDashboard},
  {key: 'tours', href: '/admin/tours', icon: Ship},
  {key: 'availability', href: '/admin/availability', icon: CalendarDays},
  {key: 'bookings', href: '/admin/bookings', icon: Receipt},
  {key: 'users', href: '/admin/users', icon: Users}
] as const;

export default async function AdminLayout({children, params}: {children: ReactNode; params: {locale: Locale}}) {
  assertAdmin(params.locale);
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-8 flex flex-wrap gap-2 rounded-3xl bg-slate-950 p-2 text-white">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              locale={params.locale}
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              <Icon className="size-4" /> {t(`nav.${item.key}`)}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}
