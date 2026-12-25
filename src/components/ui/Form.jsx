import { useId } from 'react';
import { cn } from '@/lib/cn';

const control = 'w-full rounded-2xl border-2 border-line bg-surface px-4 text-base text-ink placeholder:text-muted/75 transition-colors focus:border-brand focus:outline-none aria-invalid:border-bad';

function Field({ id, label, error, hint, children, className }) {
  return (
    <div className={cn('min-w-0', className)}>
      {label && <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>}
      {children}
      {error ? <p id={`${id}-note`} role="alert" className="mt-1.5 text-sm font-medium text-bad">{error}</p>
        : hint && <p id={`${id}-note`} className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}
const aria = (id, error, hint) => ({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined });

export function Input({ label, error, hint, className, inputClassName, ...props }) {
  const id = useId();
  return <Field {...{ id, label, error, hint, className }}><input {...aria(id, error, hint)} className={cn(control, 'h-12', inputClassName)} {...props} /></Field>;
}
export function Textarea({ label, error, hint, className, rows = 3, ...props }) {
  const id = useId();
  return <Field {...{ id, label, error, hint, className }}><textarea {...aria(id, error, hint)} rows={rows} className={cn(control, 'py-3 leading-relaxed')} {...props} /></Field>;
}
export function Select({ label, error, hint, className, children, ...props }) {
  const id = useId();
  return <Field {...{ id, label, error, hint, className }}><select {...aria(id, error, hint)} className={cn(control, 'h-12 truncate pr-8')} {...props}>{children}</select></Field>;
}
export function Switch({ label, hint, className, ...props }) {
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-4', className)}>
      <span className="min-w-0"><span className="block text-[15px] font-bold">{label}</span>{hint && <span className="block text-sm text-muted">{hint}</span>}</span>
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span aria-hidden className="relative h-8 w-14 shrink-0 rounded-full bg-line transition-colors after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-6 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky" />
    </label>
  );
}
/** Radio guruhi: segment ko'rinishida */
export function Segmented({ label, options, value, onChange, name, className }) {
  return (
    <fieldset className={cn('min-w-0', className)}>
      {label && <legend className="mb-1.5 text-sm font-bold">{label}</legend>}
      <div className="flex flex-wrap gap-1.5 rounded-2xl bg-surface-2 p-1.5">
        {options.map((o) => (
          <label key={o.value} className="flex-1">
            <input type="radio" name={name} className="peer sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            <span className="flex min-h-10 cursor-pointer items-center justify-center rounded-xl px-3 text-sm font-bold whitespace-nowrap text-muted transition-colors peer-checked:bg-surface peer-checked:text-brand-text peer-checked:shadow-soft peer-focus-visible:outline-3 peer-focus-visible:outline-sky">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
