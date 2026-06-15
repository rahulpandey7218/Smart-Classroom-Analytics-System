import { clsx } from 'clsx';
import { ArrowUpRight } from 'lucide-react';

const toneClasses = {
  blue: 'border-blue-100 bg-blue-50 text-blue-700',
  green: 'border-green-100 bg-green-50 text-green-700',
  emerald: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  indigo: 'border-indigo-100 bg-indigo-50 text-indigo-700',
  red: 'border-red-100 bg-red-50 text-red-700',
  orange: 'border-orange-100 bg-orange-50 text-orange-700',
  amber: 'border-amber-100 bg-amber-50 text-amber-700',
  rose: 'border-rose-100 bg-rose-50 text-rose-700',
  slate: 'border-slate-100 bg-slate-50 text-slate-700',
};

export const PageHeader = ({ eyebrow, title, description, actions }) => (
  <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div className="max-w-3xl">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-bold text-gray-950 sm:text-3xl">{title}</h1>
      {description && <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const Panel = ({ title, description, children, className }) => (
  <section className={clsx('rounded-lg border border-gray-200 bg-white p-5 shadow-sm', className)}>
    {(title || description) && (
      <div className="mb-4">
        {title && <h2 className="text-base font-semibold text-gray-950">{title}</h2>}
        {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
      </div>
    )}
    {children}
  </section>
);

export const MetricCard = ({ label, value, unit, trend, detail, tone = 'slate', icon: Icon }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-3xl font-bold text-gray-950">{value}</span>
          {unit && <span className="text-sm font-semibold text-gray-500">{unit}</span>}
        </div>
        {detail && <p className="mt-2 text-sm text-gray-500">{detail}</p>}
      </div>
      {Icon && (
        <div className={clsx('rounded-md border p-2', toneClasses[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
    {trend && (
      <div className="mt-4 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
        <ArrowUpRight className="h-3 w-3" />
        {trend}
      </div>
    )}
  </div>
);

export const ProgressBar = ({ label, value, tone = 'bg-blue-600' }) => (
  <div>
    <div className="mb-1 flex items-center justify-between gap-3 text-sm">
      <span className="font-medium text-gray-700">{label}</span>
      <span className="font-semibold text-gray-950">{value}%</span>
    </div>
    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
      <div className={clsx('h-full rounded-full', tone)} style={{ width: `${value}%` }} />
    </div>
  </div>
);

export const StatusBadge = ({ children, tone = 'slate' }) => (
  <span className={clsx('inline-flex rounded-md border px-2 py-1 text-xs font-semibold', toneClasses[tone])}>
    {children}
  </span>
);

export const EmptyState = ({ title, description }) => (
  <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
    <h3 className="text-base font-semibold text-gray-950">{title}</h3>
    <p className="mt-2 text-sm text-gray-600">{description}</p>
  </div>
);
