
import * as React from 'react';
export function Badge({ children, className='' }: React.PropsWithChildren<{className?:string}>) {
  return <span className={`inline-flex items-center rounded-2xl border px-2.5 py-1 text-xs ${className}`}>{children}</span>;
}
