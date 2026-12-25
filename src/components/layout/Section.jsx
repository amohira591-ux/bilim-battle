import { cn } from '@/lib/cn';
export const Container = ({ className, ...props }) => <div className={cn('mx-auto max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...props} />;
export const PageTitle = ({ title, children, action }) => (
  <div className="flex flex-col gap-5 pt-10 pb-8 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0"><h1 className="font-display text-3xl leading-tight font-extrabold sm:text-4xl">{title}</h1>{children && <p className="mt-3 max-w-2xl text-lg text-muted">{children}</p>}</div>{action}
  </div>
);
