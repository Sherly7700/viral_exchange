
import * as React from 'react';
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default'|'outline', size?: 'sm'|'md'|'lg' };
export const Button = React.forwardRef<HTMLButtonElement, Props>(function Button({ className='', variant='default', size='md', ...props}, ref) {
  const base = 'inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium shadow-sm transition active:translate-y-px';
  const variants: Record<string,string> = {
    default: 'bg-black text-white hover:opacity-90',
    outline: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-50',
  };
  const sizes: Record<string,string> = { sm:'px-3 py-1.5 text-sm', md:'px-4 py-2 text-sm', lg:'px-5 py-3 text-base'};
  return <button ref={ref} className={[base, variants[variant], sizes[size], className].join(' ')} {...props} />;
});
