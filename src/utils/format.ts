export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

export function formatDateShort(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case 'APPROVED':
    case 'ACTIVE':
    case 'PAID':
    case 'VERIFIED':
    case 'RESOLVED':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'PENDING_APPROVAL':
    case 'PENDING':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    case 'PAYMENT_PENDING':
      return 'bg-orange-50 text-orange-800 border border-orange-200';
    case 'ACCEPTED':
      return 'bg-sky-50 text-sky-800 border border-sky-200';
    case 'CONFIRMED':
      return 'bg-indigo-50 text-indigo-800 border border-indigo-200';
    case 'RETURN_PENDING':
      return 'bg-purple-50 text-purple-800 border border-purple-200';
    case 'COMPLETED':
      return 'bg-navy-soft text-navy border border-navy/15';
    case 'REJECTED':
    case 'SUSPENDED':
    case 'DISPUTED':
    case 'OPEN':
    case 'ON_HOLD':
      return 'bg-rose-50 text-rose-700 border border-rose-200';
    default:
      return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
}
