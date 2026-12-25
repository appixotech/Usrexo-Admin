import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  Lock,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../api/client';
import { formatDateShort, formatINR, statusBadgeClass } from '../utils/format';

const isDeletedUser = (u: any) => u.name === 'Deleted User' && !u.phone && !u.email;

export const UsersModule: React.FC<{ users: any[]; onReload: () => Promise<void> }> = ({ users, onReload }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'OWNERS' | 'SUSPENDED' | 'DELETED'>('ALL');

  const rows = users
    .filter((u) => {
      const deleted = isDeletedUser(u);
      if (filter === 'OWNERS') return !deleted && u.isOwnerEnabled;
      if (filter === 'SUSPENDED') return !deleted && u.status === 'SUSPENDED';
      if (filter === 'DELETED') return deleted;
      return true;
    })
    .filter((u) => `${u.name || ''} ${u.phone || ''} ${u.email || ''} ${u.location || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
      <div className="p-4 border-b border-ivory-border flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-navy">Users &amp; Product Owners</h3>
          <p className="text-[11px] text-navy/55">Unified account model: one user can both rent &amp; list items</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, phone, city..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none w-52"
            />
          </div>
          {(['ALL', 'OWNERS', 'SUSPENDED', 'DELETED'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold ${filter === f ? 'bg-navy text-white' : 'bg-ivory text-navy/70'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory/70 text-[10px] uppercase tracking-wider text-navy/60">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Capability</th>
              <th className="px-4 py-3">KYC Status</th>
              <th className="px-4 py-3">Earnings / Rating</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-border">
            {rows.map((u) => {
              const deleted = isDeletedUser(u);
              const contact = u.phone || u.email || 'Anonymized';
              const subline = [contact, u.location].filter(Boolean).join(' • ');
              const initial = (u.name || 'U').trim().charAt(0).toUpperCase();

              return (
                <tr key={u.id} className={deleted ? 'bg-ivory/30 opacity-75' : 'hover:bg-ivory/40'}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full shrink-0 overflow-hidden flex items-center justify-center text-[11px] font-extrabold text-white ${deleted ? 'bg-slate-400' : 'bg-navy'}`}>
                        {!deleted && u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={u.name} className="w-full h-full object-cover" />
                        ) : (
                          initial
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-navy truncate">{u.name}</div>
                        <div className="text-[10px] text-navy/55 truncate">{subline}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {deleted ? (
                      <span className="text-[10px] text-navy/40">—</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy-soft text-navy">
                        {u.isOwnerEnabled ? 'Renter + Owner' : 'Renter'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {deleted ? (
                      <span className="text-[10px] text-navy/40">—</span>
                    ) : (
                      <select
                        value={u.kycStatus}
                        onChange={async (e) => {
                          await adminApi.updateUser(u.id, { kycStatus: e.target.value });
                          await onReload();
                        }}
                        className="px-2 py-1 rounded-lg bg-ivory border border-ivory-border text-[10px] font-bold text-navy"
                      >
                        <option value="UNVERIFIED">UNVERIFIED</option>
                        <option value="PENDING">PENDING</option>
                        <option value="VERIFIED">VERIFIED</option>
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-navy">{formatINR(u.totalEarnings)}</div>
                    <div className="text-[10px] text-navy/55 flex items-center gap-1">
                      {(u.reviewCount ?? 0) > 0 ? (
                        <>
                          <Star className="w-3 h-3 fill-amberbrand text-amberbrand" /> {Number(u.rating ?? 0).toFixed(1)} ({u.reviewCount})
                        </>
                      ) : (
                        <span>New</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {deleted ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                        DELETED
                      </span>
                    ) : (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(u.status)}`}>{u.status}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {deleted ? (
                      <span className="text-[10px] font-semibold text-navy/40">Archived</span>
                    ) : (
                      <button
                        onClick={async () => {
                          await adminApi.updateUser(u.id, { status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' });
                          await onReload();
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold ${
                          u.status === 'ACTIVE' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Restore'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ReportsModule: React.FC<{ reports: any[]; onReload: () => Promise<void> }> = ({ reports, onReload }) => {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [actions, setActions] = useState<Record<string, string>>({});

  return (
    <div className="space-y-3">
      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-ivory-border p-8 text-center text-xs text-navy/55">
          No open reports or disputes.
        </div>
      ) : (
        reports.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-navy">{r.code}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy-soft text-navy">{r.targetType}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800">{r.priority}</span>
                </div>
                <h4 className="text-sm font-extrabold text-navy mt-1">{r.reason}</h4>
                <div className="text-xs text-navy/60">{r.targetLabel}</div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBadgeClass(r.status)}`}>{r.status}</span>
            </div>

            <p className="text-xs text-navy/75 bg-ivory p-3 rounded-xl">{r.description}</p>
            <div className="text-[10px] text-navy/50">Reported by {r.reporter?.name} on {formatDateShort(r.createdAt)}</div>

            {r.status !== 'RESOLVED' && r.status !== 'DISMISSED' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-ivory-border">
                <input
                  value={notes[r.id] || ''}
                  onChange={(e) => setNotes((p) => ({ ...p, [r.id]: e.target.value }))}
                  placeholder="Resolution note..."
                  className="px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
                />
                <select
                  value={actions[r.id] || 'Partial Deposit Deduction'}
                  onChange={(e) => setActions((p) => ({ ...p, [r.id]: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold text-navy"
                >
                  <option value="None">No refund action</option>
                  <option value="Full Refund">Full Refund</option>
                  <option value="Partial Deposit Deduction">Partial Deposit Deduction</option>
                  <option value="Release Payout">Release Payout</option>
                </select>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await adminApi.resolveReport(r.id, { status: 'DISMISSED', resolutionNote: notes[r.id] || 'Dismissed', refundAction: 'None' });
                      await onReload();
                    }}
                    className="flex-1 py-2 rounded-xl bg-ivory text-xs font-bold text-navy"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={async () => {
                      await adminApi.resolveReport(r.id, {
                        status: 'RESOLVED',
                        resolutionNote: notes[r.id] || 'Resolved by Admin Dispute Desk',
                        refundAction: actions[r.id] || 'Partial Deposit Deduction',
                      });
                      await onReload();
                    }}
                    className="flex-1 py-2 rounded-xl bg-navy text-white text-xs font-bold"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
                Outcome: {r.resolutionNote} {r.refundAction ? `(${r.refundAction})` : ''}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export const ReviewsModule: React.FC<{ reviews: any[]; onReload: () => Promise<void> }> = ({ reviews, onReload }) => (
  <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
    <div className="p-4 border-b border-ivory-border flex items-center justify-between">
      <h3 className="text-sm font-extrabold text-navy">Reviews Moderation</h3>
      <button onClick={onReload} className="text-xs font-bold text-amberbrand-deep">Refresh</button>
    </div>
    <div className="divide-y divide-ivory-border">
      {reviews.length === 0 ? (
        <div className="p-8 text-center text-xs text-navy/55">No reviews yet.</div>
      ) : (
        reviews.map((r) => (
          <div key={r.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-navy">{r.product?.name}</span>
                <span className="flex items-center gap-0.5 text-xs font-bold text-amberbrand-deep">
                  <Star className="w-3.5 h-3.5 fill-amberbrand text-amberbrand" /> {r.rating}.0
                </span>
                {r.flagged && <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">Flagged</span>}
              </div>
              <p className="text-xs text-navy/75 mt-1">{r.comment}</p>
              <div className="text-[10px] text-navy/50 mt-1">By {r.reviewer?.name} • {formatDateShort(r.createdAt)}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  await adminApi.flagReview(r.id, !r.flagged);
                  await onReload();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-ivory text-[10px] font-bold text-navy flex items-center gap-1"
              >
                <Flag className="w-3 h-3" /> {r.flagged ? 'Unflag' : 'Flag'}
              </button>
              <button
                onClick={async () => {
                  if (!window.confirm(`Delete this review for "${r.product?.name || 'item'}" by ${r.reviewer?.name || 'user'}?`)) return;
                  await adminApi.deleteReview(r.id);
                  await onReload();
                }}
                title="Delete review"
                className="p-1.5 rounded-lg bg-rose-50 text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

export const SettingsModule: React.FC<{ settings: any; onReload: () => Promise<void> }> = ({ settings, onReload }) => {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await adminApi.updateSettings({
      commissionPercent: Number(form.commissionPercent),
      paymentFeePercent: Number(form.paymentFeePercent),
      freeCancellationHours: Number(form.freeCancellationHours),
      lateFeePerDayPercent: Number(form.lateFeePerDayPercent),
      announcementText: form.announcementText,
      announcementActive: Boolean(form.announcementActive),
      autoApproveListings: Boolean(form.autoApproveListings),
      requireHandoverOtp: Boolean(form.requireHandoverOtp),
      requireReturnOtp: Boolean(form.requireReturnOtp),
      requireConditionPhotos: Boolean(form.requireConditionPhotos),
      vehiclesEnabled: Boolean(form.vehiclesEnabled),
      supportEmail: form.supportEmail,
      supportPhone: form.supportPhone,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    await onReload();
  };

  return (
    <div className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-navy">Commission, Safety &amp; System Settings</h3>
          <p className="text-[11px] text-navy/55">Applies live to new bookings &amp; Usrexo-App Home announcements</p>
        </div>
        {saved && <span className="text-xs font-bold text-emerald-700">Saved!</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] font-bold text-navy/70 block mb-1">Commission (%)</label>
          <input type="number" value={form.commissionPercent ?? 10} onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-sm font-bold" />
        </div>
        <div>
          <label className="text-[11px] font-bold text-navy/70 block mb-1">Payment Fee (%)</label>
          <input type="number" value={form.paymentFeePercent ?? 2} onChange={(e) => setForm({ ...form, paymentFeePercent: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-sm font-bold" />
        </div>
        <div>
          <label className="text-[11px] font-bold text-navy/70 block mb-1">Free Cancel (hrs)</label>
          <input type="number" value={form.freeCancellationHours ?? 24} onChange={(e) => setForm({ ...form, freeCancellationHours: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-sm font-bold" />
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-navy/70 block mb-1">Live Mobile Announcement</label>
        <input value={form.announcementText ?? ''} onChange={(e) => setForm({ ...form, announcementText: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-bold text-navy/70 block mb-1">Support Email</label>
          <input
            type="email"
            value={form.supportEmail ?? ''}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            placeholder="appixotech@gmail.com"
            className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold"
          />
          <p className="text-[10px] text-navy/45 mt-1">Shown in App → Profile → Help &amp; Support</p>
        </div>
        <div>
          <label className="text-[11px] font-bold text-navy/70 block mb-1">Support Phone</label>
          <input
            type="tel"
            value={form.supportPhone ?? ''}
            onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            placeholder="+91 8092107854"
            className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold"
          />
          <p className="text-[10px] text-navy/45 mt-1">Used for urgent booking &amp; deposit help</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {(
          [
            ['announcementActive', 'Show announcement bar on App Home'],
            ['autoApproveListings', 'Auto-approve new listings'],
            ['requireHandoverOtp', 'Require 4-digit Handover OTP'],
            ['requireReturnOtp', 'Require 4-digit Return OTP'],
            ['requireConditionPhotos', 'Require condition photos'],
            ['vehiclesEnabled', 'Enable Bikes & Vehicles category'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2.5 p-3 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold text-navy cursor-pointer">
            <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} className="accent-navy w-4 h-4" />
            {label}
          </label>
        ))}
      </div>

      <button onClick={handleSave} className="px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold inline-flex items-center gap-2">
        <Save className="w-4 h-4" /> Save Settings Live
      </button>
    </div>
  );
};

const ALL_PERMS = ['dashboard', 'users', 'products', 'categories', 'bookings', 'payments', 'payouts', 'reports', 'reviews', 'banners', 'settings', 'admins'];

export const AdminsModule: React.FC<{ admins: any[]; onReload: () => Promise<void> }> = ({ admins, onReload }) => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    adminApi.auditLogs().then(setLogs).catch(() => setLogs([]));
  }, []);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {admins.map((a) => {
          const isSuper = a.role === 'SUPER_ADMIN';
          const perms: string[] = a.adminPermissions || [];
          return (
            <div key={a.id} className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-extrabold text-navy flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amberbrand" /> {a.name}
                  </div>
                  <div className="text-[11px] text-navy/55">{a.email}</div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${isSuper ? 'bg-amberbrand-soft text-amberbrand-deep' : 'bg-navy-soft text-navy'}`}>
                  {isSuper ? 'Super Admin' : 'Admin (Restricted)'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_PERMS.map((p) => {
                  const checked = isSuper || perms.includes(p);
                  return (
                    <label key={p} className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-ivory border border-ivory-border text-[11px] font-semibold capitalize">
                      {isSuper ? (
                        <Lock className="w-3 h-3 text-amberbrand shrink-0" />
                      ) : (
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={async () => {
                            const next = checked ? perms.filter((k) => k !== p) : [...perms, p];
                            await adminApi.updateAdminPermissions(a.id, next);
                            await onReload();
                          }}
                          className="accent-navy"
                        />
                      )}
                      {p}
                    </label>
                  );
                })}
              </div>
              {isSuper && (
                <div className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Unrestricted access to all 12 modules
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-ivory-border flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-navy">Admin Audit Log ({logs.length})</h3>
          <button onClick={() => adminApi.auditLogs().then(setLogs)} className="text-xs font-bold text-amberbrand-deep flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
        <div className="divide-y divide-ivory-border max-h-72 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="p-6 text-center text-xs text-navy/50">No audit actions logged yet.</div>
          ) : (
            logs.map((l) => (
              <div key={l.id} className="px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-navy">{l.action}</span>
                  <span className="text-navy/55"> • {l.entityType} ({l.entityId || '—'})</span>
                  <div className="text-[10px] text-navy/50">By {l.admin?.name || 'Admin'}</div>
                </div>
                <span className="text-[10px] text-navy/45">{formatDateShort(l.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
