import React, { useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { adminApi } from '../api/client';
import { formatDateShort, formatINR, statusBadgeClass } from '../utils/format';

const BOOKING_STATUSES = [
  'ALL',
  'STALE_PENDING',
  'PENDING',
  'ACCEPTED',
  'PAYMENT_PENDING',
  'CONFIRMED',
  'ACTIVE',
  'RETURN_PENDING',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
  'DISPUTED',
];

export const BookingsModule: React.FC<{
  bookings: any[];
  onReload: () => Promise<void>;
}> = ({ bookings, onReload }) => {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = bookings
    .filter((b) => {
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'STALE_PENDING') {
        const ageHours = (Date.now() - new Date(b.createdAt).getTime()) / 3600000;
        return b.status === 'PENDING' && ageHours >= 12;
      }
      return b.status === statusFilter;
    })
    .filter((b) => `${b.code} ${b.product?.name || ''} ${b.renter?.name || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
      <div className="p-4 border-b border-ivory-border space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-navy">Bookings Oversight (10-Status Lifecycle)</h3>
            <p className="text-[11px] text-navy/55">Owners approve routine Pending requests; Admin overrides exceptions only</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code, item, renter..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none w-52"
              />
            </div>
            <button onClick={onReload} className="p-2 rounded-xl bg-ivory" title="Refresh">
              <RefreshCw className="w-3.5 h-3.5 text-navy" />
            </button>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {BOOKING_STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                statusFilter === st ? 'bg-navy text-white' : st === 'STALE_PENDING' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-ivory text-navy/70'
              }`}
            >
              {st === 'STALE_PENDING' ? 'Stale Pending (>12h)' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory/70 text-[10px] uppercase tracking-wider text-navy/60">
            <tr>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Renter → Owner</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Rental / Deposit</th>
              <th className="px-4 py-3">OTPs</th>
              <th className="px-4 py-3">Status Override</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-navy/50">No bookings match this filter.</td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id} className="hover:bg-ivory/40">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-navy">{b.code}</div>
                    <div className="text-[10px] text-navy/55 truncate max-w-[160px]">{b.product?.name}</div>
                  </td>
                  <td className="px-4 py-3 text-[11px]">
                    <strong>{b.renter?.name}</strong> → {b.owner?.name}
                  </td>
                  <td className="px-4 py-3 text-[11px] whitespace-nowrap">
                    {formatDateShort(b.startDate)} – {formatDateShort(b.endDate)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-navy">{formatINR(b.rentalSubtotal)}</span>
                      {b.rentalUnit && (
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          b.rentalUnit === 'WEEKLY'
                            ? 'bg-emerald-50 text-emerald-700'
                            : b.rentalUnit === 'HOURLY'
                            ? 'bg-amberbrand-soft text-amberbrand-deep'
                            : 'bg-navy-soft text-navy'
                        }`}>
                          {b.rentalUnit}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-navy/55">Dep {formatINR(b.securityDeposit)}</div>
                    <div className="text-[9.5px] text-navy/50 mt-0.5">
                      Fee {formatINR(b.platformCommission ?? 0)} ({b.commissionRate ?? 10}%) • Owner {formatINR(b.ownerEarnings ?? 0)}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-navy/70">
                    <div>H: {b.handoverOtp}</div>
                    <div>R: {b.returnOtp}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={b.status}
                      onChange={async (e) => {
                        await adminApi.overrideBookingStatus(b.id, e.target.value, 'Admin console override');
                        await onReload();
                      }}
                      className={`px-2 py-1 rounded-full text-[10px] font-bold outline-none ${statusBadgeClass(b.status)}`}
                    >
                      {BOOKING_STATUSES.slice(2).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const PaymentsModule: React.FC<{
  payments: any[];
  onReload: () => Promise<void>;
}> = ({ payments, onReload }) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const totalRental = payments.reduce((s, p) => s + (p.rentalAmount || 0), 0);
  const totalComm = payments.reduce((s, p) => s + (p.commissionAmount || 0), 0);
  const heldDeposits = payments.filter((p) => p.depositStatus === 'HELD').reduce((s, p) => s + (p.depositAmount || 0), 0);

  const runRefund = async (p: any, status: 'DEPOSIT_REFUNDED' | 'REFUNDED') => {
    const label = status === 'REFUNDED'
      ? `FULL payment (${formatINR(p.totalAmount)}) & deposit`
      : `security deposit (${formatINR(p.depositAmount)})`;
    if (!window.confirm(`Initiate Razorpay refund for ${label} on ${p.booking?.code || 'this booking'}?`)) return;
    setBusyId(p.id);
    setNotice(null);
    try {
      const res: any = await adminApi.updatePayment(p.id, status, 'REFUNDED');
      setNotice({
        type: 'ok',
        text: res?.razorpayRefundId
          ? `Refund initiated via Razorpay (${res.razorpayRefundId}) for ${p.booking?.code || p.id}.`
          : `Refund marked complete for ${p.booking?.code || p.id}.`,
      });
      await onReload();
    } catch (e: any) {
      setNotice({ type: 'err', text: e?.message || 'Refund failed.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div className={`px-4 py-3 rounded-xl text-xs font-bold border ${
          notice.type === 'ok'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-rose-50 text-rose-700 border-rose-200'
        }`}>
          {notice.text}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm">
          <div className="text-[11px] font-bold text-navy/55">Gross Rental Revenue</div>
          <div className="text-xl font-extrabold text-navy mt-1">{formatINR(totalRental)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm">
          <div className="text-[11px] font-bold text-navy/55">Platform Commission</div>
          <div className="text-xl font-extrabold text-amberbrand-deep mt-1">{formatINR(totalComm)}</div>
        </div>
        <div className="bg-navy text-white rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-bold text-white/70">Refundable Deposits Held</div>
          <div className="text-xl font-extrabold text-amberbrand mt-1">{formatINR(heldDeposits)}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-ivory-border flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-navy">Payment &amp; Deposit Ledger</h3>
          <button onClick={onReload} className="text-xs font-bold text-amberbrand-deep">Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory/70 text-[10px] uppercase tracking-wider text-navy/60">
              <tr>
                <th className="px-4 py-3">Booking / Ref</th>
                <th className="px-4 py-3">Renter</th>
                <th className="px-4 py-3">Rental</th>
                <th className="px-4 py-3">Comm.</th>
                <th className="px-4 py-3">Deposit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-ivory/40">
                  <td className="px-4 py-3">
                    <div className="font-bold text-navy">{p.booking?.code}</div>
                    <div className="text-[10px] font-mono text-navy/50">{p.gatewayRef}</div>
                    <div className="text-[10px] text-navy/55">
                      {formatDateShort(p.createdAt)}{p.method ? ` • ${String(p.method).replace(/_/g, ' ')}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.renter?.name}</td>
                  <td className="px-4 py-3 font-bold">{formatINR(p.rentalAmount)}</td>
                  <td className="px-4 py-3 font-bold text-amberbrand-deep">{formatINR(p.commissionAmount)}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold">{formatINR(p.depositAmount)}</div>
                    <div className="text-[10px] text-navy/55">{p.depositStatus}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(p.status)}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    {p.depositStatus === 'HELD' && (
                      <>
                        <button
                          disabled={busyId === p.id}
                          onClick={() => runRefund(p, 'DEPOSIT_REFUNDED')}
                          className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold disabled:opacity-50"
                        >
                          {busyId === p.id ? 'Refunding...' : 'Refund Deposit'}
                        </button>
                        <button
                          disabled={busyId === p.id}
                          onClick={() => runRefund(p, 'REFUNDED')}
                          className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold disabled:opacity-50"
                        >
                          Full Refund
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const PayoutsModule: React.FC<{
  payouts: any[];
  onReload: () => Promise<void>;
}> = ({ payouts, onReload }) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleStatusChange = async (po: any, nextStatus: string) => {
    let utrRef: string | undefined;
    if (nextStatus === 'PAID') {
      const entered = window.prompt(
        `Enter bank UTR / UPI reference for ${po.booking?.code || 'this payout'} (optional):`,
        po.utrRef || '',
      );
      if (entered === null) return;
      utrRef = entered.trim() || undefined;
    }
    setBusyId(po.id);
    setNotice(null);
    try {
      await adminApi.updatePayout(po.id, nextStatus, utrRef);
      setNotice({
        type: 'ok',
        text: `Payout for ${po.booking?.code || po.id} updated to ${nextStatus}${utrRef ? ` (UTR: ${utrRef})` : ''}.`,
      });
      await onReload();
    } catch (e: any) {
      setNotice({ type: 'err', text: e?.message || 'Failed to update payout.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-bold border ${
            notice.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          {notice.text}
        </div>
      )}
      <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-ivory-border flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-navy">Owner Payouts</h3>
            <p className="text-[11px] text-navy/55">Dispute bookings hold payouts automatically until resolved</p>
          </div>
          <button onClick={onReload} className="text-xs font-bold text-amberbrand-deep">Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory/70 text-[10px] uppercase tracking-wider text-navy/60">
              <tr>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Owner / Bank</th>
                <th className="px-4 py-3">Gross</th>
                <th className="px-4 py-3">Comm.</th>
                <th className="px-4 py-3">Net Payout</th>
                <th className="px-4 py-3">Status / UTR Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {payouts.map((po) => (
                <tr key={po.id} className="hover:bg-ivory/40">
                  <td className="px-4 py-3 font-bold text-navy">{po.booking?.code}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-navy">{po.owner?.name}</div>
                    {po.owner?.payoutMethod === 'UPI' && po.owner?.payoutUpiId ? (
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(po.owner.payoutUpiId)}
                        title="Click to copy UPI ID"
                        className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mt-0.5 hover:underline"
                      >
                        UPI: {po.owner.payoutUpiId}
                      </button>
                    ) : po.owner?.payoutMethod === 'BANK' && po.owner?.payoutAccountNumber ? (
                      <div className="text-[10px] text-navy/70 mt-0.5 space-y-0.5">
                        <div className="font-semibold">{po.owner.payoutAccountName}</div>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard?.writeText(`${po.owner.payoutAccountNumber} | ${po.owner.payoutIfsc}`)}
                          title="Click to copy Account & IFSC"
                          className="font-mono font-bold text-navy bg-navy-soft px-1.5 py-0.5 rounded hover:underline"
                        >
                          A/C {po.owner.payoutAccountNumber} • {po.owner.payoutIfsc}
                        </button>
                      </div>
                    ) : (
                      <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
                        {po.bankAccount && po.bankAccount !== 'Linked Bank' ? po.bankAccount : 'No bank/UPI added yet'}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{formatINR(po.grossRental)}</td>
                  <td className="px-4 py-3 text-rose-600">−{formatINR(po.commissionDeducted)}</td>
                  <td className="px-4 py-3 font-extrabold text-emerald-700">{formatINR(po.netPayout)}</td>
                  <td className="px-4 py-3 space-y-1">
                    <select
                      value={po.status}
                      disabled={busyId === po.id}
                      onChange={(e) => handleStatusChange(po, e.target.value)}
                      className={`px-2 py-1 rounded-full text-[10px] font-bold outline-none disabled:opacity-50 ${statusBadgeClass(po.status)}`}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="PAID">PAID</option>
                      <option value="ON_HOLD">ON_HOLD</option>
                    </select>
                    {po.utrRef && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => navigator.clipboard?.writeText(po.utrRef)}
                          title="Click to copy UTR / Ref"
                          className="text-[10px] font-mono text-navy/80 bg-ivory border border-ivory-border px-1.5 py-0.5 rounded hover:underline"
                        >
                          UTR: {po.utrRef}
                        </button>
                      </div>
                    )}
                    {po.status === 'PAID' && (
                      <button
                        type="button"
                        disabled={busyId === po.id}
                        onClick={() => handleStatusChange(po, 'PAID')}
                        className="block text-[10px] font-bold text-amberbrand-deep hover:underline disabled:opacity-50"
                      >
                        {po.utrRef ? 'Edit UTR' : '+ Add UTR'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
