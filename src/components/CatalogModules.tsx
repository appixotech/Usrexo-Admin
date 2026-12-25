import React, { useMemo, useState } from 'react';
import {
  Users,
  Package,
  CalendarDays,
  IndianRupee,
  Lock,
  Plus,
  Edit3,
  Eye,
  CheckCircle2,
  XCircle,
  Ban,
  Sparkles,
  Megaphone,
  Trash2,
  X,
  Search,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { adminApi } from '../api/client';
import { formatINR, statusBadgeClass } from '../utils/format';

const PIE_COLORS = ['#102A43', '#F28C28', '#2A557E', '#10B981', '#8B5CF6', '#94A3B8', '#EF4444'];

export const DashboardModule: React.FC<{
  stats: any;
  products: any[];
  bookings: any[];
  categories: any[];
  onNavigate: (mod: any) => void;
}> = ({ stats, products, bookings, categories, onNavigate }) => {
  const categoryData = useMemo(
    () =>
      categories.map((c) => ({
        name: String(c.name || '').split('&')[0].trim(),
        count: c._count?.products ?? products.filter((p) => p.categoryId === c.id).length,
      })),
    [categories, products]
  );

  const statusData = useMemo(() => {
    const map: Record<string, number> = {};
    bookings.forEach((b) => {
      map[b.status] = (map[b.status] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [bookings]);

  const pendingProducts = products.filter((p) => p.status === 'PENDING_APPROVAL');

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-navy/60">Total Users</span>
            <span className="w-8 h-8 rounded-xl bg-navy-soft text-navy flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-navy">{stats.totalUsers ?? 0}</div>
          <div className="text-[11px] font-semibold text-emerald-700 mt-1">
            {stats.activeOwners ?? 0} active owners
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-navy/60">Listings</span>
            <span className="w-8 h-8 rounded-xl bg-amberbrand-soft text-amberbrand-deep flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-navy">{stats.totalProducts ?? 0}</div>
          <button
            onClick={() => onNavigate('products')}
            className="text-[11px] font-semibold text-amberbrand-deep mt-1 hover:underline"
          >
            {stats.pendingProducts ?? 0} pending approval →
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-navy/60">Bookings</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <CalendarDays className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-navy">{stats.totalBookings ?? 0}</div>
          <button
            onClick={() => onNavigate('reports')}
            className="text-[11px] font-semibold text-rose-600 mt-1 hover:underline"
          >
            {stats.openReports ?? 0} open reports →
          </button>
        </div>

        <div className="bg-navy text-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-white/70">Platform Revenue</span>
            <span className="w-8 h-8 rounded-xl bg-white/15 text-amberbrand flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold">{formatINR(stats.platformRevenue ?? 0)}</div>
          <div className="text-[11px] font-semibold text-amberbrand mt-1">
            {formatINR(stats.depositsHeld ?? 0)} deposits held
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm">
          <h3 className="text-sm font-extrabold text-navy mb-3">Inventory by Category</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" name="Listings" fill="#102A43" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm">
          <h3 className="text-sm font-extrabold text-navy mb-3">Booking Status Mix</h3>
          {statusData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-navy/50">
              No bookings recorded yet.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-navy">Pending Listings Queue ({pendingProducts.length})</h3>
          <button onClick={() => onNavigate('products')} className="text-xs font-bold text-amberbrand-deep hover:underline">
            Open Products →
          </button>
        </div>
        {pendingProducts.length === 0 ? (
          <div className="text-xs text-navy/55 py-2">All listings have been moderated.</div>
        ) : (
          pendingProducts.slice(0, 4).map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-navy truncate">{p.name}</div>
                <div className="text-[11px] text-amber-800">
                  {p.location} • {formatINR(p.dailyPrice)}/day
                  {p.weeklyPrice ? ` • Wk ${formatINR(p.weeklyPrice)}` : ''}
                  {p.hourlyPrice ? ` • Hr ${formatINR(p.hourlyPrice)}` : ''}
                  {p.minRentalDays > 1 ? ` • Min ${p.minRentalDays}d` : ''}
                </div>
              </div>
              <button
                onClick={() => onNavigate('products')}
                className="px-3 py-1.5 rounded-lg bg-navy text-white text-[11px] font-bold shrink-0"
              >
                Review
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const CategoriesModule: React.FC<{
  categories: any[];
  onReload: () => Promise<void>;
}> = ({ categories, onReload }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [launchNote, setLaunchNote] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await adminApi.createCategory({
        name: name.trim(),
        slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: description.trim() || 'Dynamic rental category',
        active: !requiresVerification,
        requiresVerification,
        launchNote: launchNote.trim() || undefined,
      });
      setName('');
      setDescription('');
      setRequiresVerification(false);
      setLaunchNote('');
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <div className="xl:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h4 className="text-sm font-extrabold text-navy truncate">{cat.name}</h4>
                  {cat.requiresVerification && <Lock className="w-3.5 h-3.5 text-amberbrand-deep shrink-0" />}
                </div>
                <span className="text-[10px] font-mono text-navy/45">/{cat.slug}</span>
              </div>
              <p className="text-xs text-navy/65 mt-1 leading-relaxed">{cat.description}</p>
            </div>
            {cat.launchNote && (
              <div className="text-[10px] font-medium bg-ivory border border-ivory-border rounded-lg px-2.5 py-1.5 text-navy/75">
                {cat.launchNote}
              </div>
            )}
            <div className="flex items-center justify-between pt-2.5 border-t border-ivory-border">
              <span className="text-[11px] font-bold text-navy/60">
                {cat._count?.products ?? 0} listing(s)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditing({ ...cat })}
                  className="p-1.5 rounded-lg bg-ivory hover:bg-navy-soft text-navy"
                  title="Edit launch note"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={async () => {
                    await adminApi.updateCategory(cat.id, { active: !cat.active });
                    await onReload();
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                    cat.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {cat.active ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm h-fit space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-navy flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-amberbrand" /> Add Dynamic Category
          </h3>
          <p className="text-[11px] text-navy/60 mt-0.5">
            Appears immediately on Usrexo-App Home &amp; Search without app updates.
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name (e.g. Audio & DJ Gear)"
            className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none focus:border-navy"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Short description..."
            className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
          />
          <input
            value={launchNote}
            onChange={(e) => setLaunchNote(e.target.value)}
            placeholder="Optional launch/gating note"
            className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-navy/80 cursor-pointer">
            <input
              type="checkbox"
              checked={requiresVerification}
              onChange={(e) => setRequiresVerification(e.target.checked)}
              className="accent-navy"
            />
            Requires verification (starts disabled)
          </label>
          <button
            disabled={saving}
            type="submit"
            className="w-full py-2.5 rounded-xl bg-navy hover:bg-navy-deep text-white text-xs font-bold"
          >
            {saving ? 'Creating...' : 'Create Category'}
          </button>
        </form>

        {editing && (
          <div className="pt-4 border-t border-ivory-border space-y-2.5">
            <div className="text-xs font-extrabold text-navy">Edit: {editing.name}</div>
            <input
              value={editing.launchNote || ''}
              onChange={(e) => setEditing({ ...editing, launchNote: e.target.value })}
              placeholder="Launch / verification note"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setEditing(null)} className="py-2 rounded-xl bg-ivory text-xs font-bold">
                Cancel
              </button>
              <button
                onClick={async () => {
                  await adminApi.updateCategory(editing.id, { launchNote: editing.launchNote });
                  setEditing(null);
                  await onReload();
                }}
                className="py-2 rounded-xl bg-amberbrand text-white text-xs font-bold"
              >
                Save Note
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ProductsModule: React.FC<{
  products: any[];
  onReload: () => Promise<void>;
}> = ({ products, onReload }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [detail, setDetail] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const statuses = ['ALL', 'PENDING_APPROVAL', 'APPROVED', 'PAUSED', 'SUSPENDED', 'REJECTED'];

  const filtered = products
    .filter((p) => (statusFilter === 'ALL' ? true : p.status === statusFilter))
    .filter((p) => `${p.name} ${p.location} ${p.owner?.name || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-ivory-border space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-navy">Product Listings Moderation</h3>
              <p className="text-[11px] text-navy/55">Inspect, approve, reject (with reason), suspend, or feature gear</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-2.5" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search item, owner, area..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none w-52"
                />
              </div>
              <button onClick={onReload} className="p-2 rounded-xl bg-ivory hover:bg-ivory-deep" title="Refresh">
                <RefreshCw className="w-3.5 h-3.5 text-navy" />
              </button>
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {statuses.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                  statusFilter === st ? 'bg-navy text-white' : 'bg-ivory text-navy/70'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory/70 text-[10px] uppercase tracking-wider text-navy/60">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Daily / Deposit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-navy/50">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-ivory/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-12 h-10 rounded-lg bg-ivory-deep overflow-hidden shrink-0 flex items-center justify-center">
                          {p.images?.[0]?.url ? (
                            <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-4 h-4 text-navy/30" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-navy truncate max-w-[200px]">{p.name}</div>
                          <div className="text-[10px] text-navy/55 flex items-center gap-1.5 flex-wrap">
                            <span>{p.category?.name} • {p.location}</span>
                            {p.lat != null && p.lng != null ? (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 text-[9px] font-bold">GPS</span>
                            ) : (
                              <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 text-[9px] font-bold">No pin</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-navy">{p.owner?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-navy">{formatINR(p.dailyPrice)}/day</div>
                      <div className="text-[10px] text-navy/55">Dep {formatINR(p.securityDeposit)}</div>
                      {(p.weeklyPrice || p.hourlyPrice || (p.minRentalDays ?? 1) > 1) && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.weeklyPrice > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-bold">
                              Wk {formatINR(p.weeklyPrice)}
                            </span>
                          )}
                          {p.hourlyPrice > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-navy-soft text-navy text-[9px] font-bold">
                              Hr {formatINR(p.hourlyPrice)}
                            </span>
                          )}
                          {(p.minRentalDays ?? 1) > 1 && (
                            <span className="px-1.5 py-0.5 rounded bg-amberbrand-soft text-amberbrand-deep text-[9px] font-bold">
                              Min {p.minRentalDays}d
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(p.status)}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={async () => {
                          await adminApi.moderateProduct(p.id, { featured: !p.featured });
                          await onReload();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 ${
                          p.featured ? 'bg-amberbrand-soft text-amberbrand-deep' : 'bg-ivory text-navy/50'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" /> {p.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setDetail(p);
                            setRejectReason(p.rejectionReason || '');
                          }}
                          className="p-1.5 rounded-lg bg-ivory hover:bg-navy-soft"
                          title="Inspect"
                        >
                          <Eye className="w-3.5 h-3.5 text-navy" />
                        </button>
                        {p.status !== 'APPROVED' && (
                          <button
                            onClick={async () => {
                              await adminApi.moderateProduct(p.id, { status: 'APPROVED', rejectionReason: null });
                              await onReload();
                            }}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100"
                            title="Approve"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          </button>
                        )}
                        {p.status !== 'SUSPENDED' && (
                          <button
                            onClick={async () => {
                              await adminApi.moderateProduct(p.id, { status: 'SUSPENDED', rejectionReason: 'Admin policy hold' });
                              await onReload();
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"
                            title="Suspend"
                          >
                            <Ban className="w-3.5 h-3.5 text-slate-700" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 bg-navy/50 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-3 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-navy">Listing Inspection</h4>
              <button onClick={() => setDetail(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="text-base font-extrabold text-navy">{detail.name}</div>
            <p className="text-xs text-navy/75 leading-relaxed">{detail.description}</p>
            <div className="grid grid-cols-2 gap-2 text-[11px] bg-ivory p-3 rounded-xl">
              <div><span className="text-navy/55">Daily:</span> <strong>{formatINR(detail.dailyPrice)}</strong></div>
              <div><span className="text-navy/55">Weekly:</span> <strong>{detail.weeklyPrice ? formatINR(detail.weeklyPrice) : '—'}</strong></div>
              <div><span className="text-navy/55">Hourly:</span> <strong>{detail.hourlyPrice ? formatINR(detail.hourlyPrice) : '—'}</strong></div>
              <div><span className="text-navy/55">Min rental:</span> <strong>{detail.minRentalDays ?? 1} {(detail.minRentalDays ?? 1) === 1 ? 'day' : 'days'}</strong></div>
              <div><span className="text-navy/55">Condition:</span> <strong>{detail.condition}</strong></div>
              <div><span className="text-navy/55">Pickup:</span> <strong>{detail.pickupMethod}</strong></div>
              <div><span className="text-navy/55">Owner declared:</span> <strong>{detail.ownershipDeclared ? 'Yes' : 'No'}</strong></div>
              <div><span className="text-navy/55">Deposit:</span> <strong>{formatINR(detail.securityDeposit)}</strong></div>
              <div className="col-span-2 flex items-center justify-between pt-1 border-t border-ivory-border">
                <span>
                  <span className="text-navy/55">City:</span> <strong>{detail.city || detail.location || '—'}</strong>
                </span>
                {detail.lat != null && detail.lng != null ? (
                  <a
                    href={`https://www.google.com/maps?q=${detail.lat},${detail.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold hover:underline"
                  >
                    Map pinned ↗
                  </a>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">
                    No GPS pin
                  </span>
                )}
              </div>
            </div>
            <input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason (required when rejecting)"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={async () => {
                  await adminApi.moderateProduct(detail.id, {
                    status: 'REJECTED',
                    rejectionReason: rejectReason.trim() || 'Incomplete photos or details',
                  });
                  setDetail(null);
                  await onReload();
                }}
                className="py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold flex items-center justify-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
              <button
                onClick={async () => {
                  await adminApi.moderateProduct(detail.id, { status: 'APPROVED', rejectionReason: null });
                  setDetail(null);
                  await onReload();
                }}
                className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const BannersModule: React.FC<{
  banners: any[];
  onReload: () => Promise<void>;
}> = ({ banners, onReload }) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Explore gear');
  const [placement, setPlacement] = useState<'HOME_HERO' | 'OWNER_PROMO' | 'ANNOUNCEMENT_BAR'>('HOME_HERO');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await adminApi.createBanner({
      title: title.trim(),
      subtitle: subtitle.trim(),
      ctaLabel: ctaLabel.trim() || 'Explore',
      placement,
      active: true,
    });
    setTitle('');
    setSubtitle('');
    await onReload();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <div className="xl:col-span-2 space-y-3">
        {banners.length === 0 ? (
          <div className="bg-white rounded-2xl border border-ivory-border p-8 text-center text-xs text-navy/55">
            No banners created yet.
          </div>
        ) : (
          banners.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-ivory-border p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-xl bg-navy text-amberbrand flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-navy truncate">{b.title}</div>
                  <div className="text-xs text-navy/60 truncate">{b.subtitle}</div>
                  <div className="text-[10px] font-bold text-navy/45 mt-0.5">
                    {b.placement} • CTA: {b.ctaLabel} • {b.clicks ?? 0} clicks
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    await adminApi.updateBanner(b.id, { active: !b.active });
                    await onReload();
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                    b.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {b.active ? 'Live' : 'Paused'}
                </button>
                <button
                  onClick={async () => {
                    await adminApi.deleteBanner(b.id);
                    await onReload();
                  }}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                  title="Delete banner"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm h-fit space-y-3">
        <h3 className="text-sm font-extrabold text-navy flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-amberbrand" /> New Banner
        </h3>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Headline"
          className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
          required
        />
        <input
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Subtitle"
          className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
        />
        <input
          value={ctaLabel}
          onChange={(e) => setCtaLabel(e.target.value)}
          placeholder="CTA Button Label"
          className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs outline-none"
        />
        <select
          value={placement}
          onChange={(e) => setPlacement(e.target.value as typeof placement)}
          className="w-full px-3 py-2.5 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold text-navy"
        >
          <option value="HOME_HERO">Home Hero</option>
          <option value="OWNER_PROMO">Owner Promo</option>
          <option value="ANNOUNCEMENT_BAR">Announcement Bar</option>
        </select>
        <button type="submit" className="w-full py-2.5 rounded-xl bg-navy text-white text-xs font-bold">
          Publish Banner
        </button>
      </form>
    </div>
  );
};
