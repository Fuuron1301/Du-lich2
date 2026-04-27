import {ChevronRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

export type Crumb = {label: string; href?: string};

export function Breadcrumbs({items, locale}: {items: Crumb[]; locale: Locale}) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1">
              {item.href && !isLast ? (
                <Link
                  href={item.href as never}
                  locale={locale}
                  className="transition hover:text-brand-700"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? 'text-slate-800' : ''}>{item.label}</span>
              )}
              {!isLast ? <ChevronRight className="size-3 text-slate-400" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
