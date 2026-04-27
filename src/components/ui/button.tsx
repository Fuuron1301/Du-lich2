import {clsx} from 'clsx';
import type {ButtonHTMLAttributes, ReactNode} from 'react';

export function Button({children, className, ...props}: ButtonHTMLAttributes<HTMLButtonElement> & {children: ReactNode}) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-cyan-200 disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
