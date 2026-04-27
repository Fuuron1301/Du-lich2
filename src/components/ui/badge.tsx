import {clsx} from 'clsx';
import type {ReactNode} from 'react';

export function Badge({children, className}: {children: ReactNode; className?: string}) {
  return <span className={clsx('rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-brand-700', className)}>{children}</span>;
}
