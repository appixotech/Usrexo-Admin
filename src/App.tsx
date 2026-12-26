import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  FolderKanban,
  CalendarDays,
  CreditCard,
  Banknote,
  ShieldAlert,
  Star,
  Megaphone,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Lock,
  RefreshCw,
} from 'lucide-react';
import {
  adminApi,
  AdminProfile,
  clearAdminSession,
  getStoredAdmin,
  getStoredToken,
  saveAdminSession,
} from './api/client';
import { BannersModule, CategoriesModule, DashboardModule, ProductsModule } from './components/CatalogModules';
import { BookingsModule, PaymentsModule, PayoutsModule } from './components/FinanceModules';
import { AdminsModule, ReportsModule, ReviewsModule, SettingsModule, UsersModule } from './components/GovernanceModules';
import { statusBadgeClass } from './utils/format';

type ModId =
  | 'dashboard' | 'users' | 'products' | 'categories' | 'bookings'
  | 'payments' | 'payouts' | 'reports' | 'reviews' | 'banners' | 'settings' | 'admins';

const NAV: { id: ModId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users & Owners', icon: Users },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'payouts', label: 'Payouts', icon: Banknote },
  { id: 'reports', label: 'Reports & Disputes', icon: ShieldAlert },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'banners', label: 'Banners', icon: Megaphone },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'admins', label: 'Admin Roles', icon: ShieldCheck },
];

const LoginView: React.FC<{ onSuccess: (admin: AdminProfile) => void }> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.login(email, password);
      saveAdminSession(res.accessToken, res.admin);
      onSuccess(res.admin);
    } catch (err: any) {
      setError(err.message || 'Could not reach Usrexo-Backend at localhost:4000');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-ivory-border shadow-xl overflow-hidden">
        <div className="bg-navy px-7 py-7 text-center">
          <img src="/images/usrexo-logo-dark.png" alt="Usrexo" className="h-10 mx-auto object-contain" />
          <p className="text-xs text-amberbrand font-bold uppercase tracking-widest mt-3">Admin Control Console</p>
        </div>
        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-bold text-navy/80 block mb-1">Admin Email</label>
            <input
              type="email"
              placeholder="admin@usrexo.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-ivory-border text-sm outline-none focus:border-navy"
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-navy/80 block mb-1">Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-ivory-border text-sm outline-none focus:border-navy"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-navy hover:bg-navy-deep text-white font-bold text-sm transition"
          >
            {loading ? 'Signing in...' : 'Sign in to Admin Panel'}
          </button>
          <p className="text-[11px] text-navy/50 text-center">
            Connects to <code className="font-mono">Usrexo-Backend</code> (<code>/api/v1/admin/*</code>).
          </p>
        </form>
      </div>
    </div>
  );
};

export default function App() {
  const [admin, setAdmin] = useState<AdminProfile | null>(() => (getStoredToken() ? getStoredAdmin() : null));
  const [mod, setMod] = useState<ModId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<any>(null);
  const [dashBundle, setDashBundle] = useState<{ stats: any; products: any[]; bookings: any[]; categories: any[] } | null>(null);
  const [navCounts, setNavCounts] = useState<{ products: number; payments: number; payouts: number; reports: number }>({
    products: 0,
    payments: 0,
    payouts: 0,
    reports: 0,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const canAccess = (m: ModId) => admin?.role === 'SUPER_ADMIN' || admin?.adminPermissions?.includes(m);

  const syncNavCountsFromStats = (stats: any) => {
    if (!stats) return;
    setNavCounts({
      products: Number(stats.pendingProducts || 0),
      payments: Number(stats.heldDepositsCount || 0),
      payouts: Number(stats.pendingPayouts || 0),
      reports: Number(stats.openReports || 0),
    });
  };

  const refreshNavCounts = async () => {
    if (!admin || !canAccess('dashboard')) return;
    try {
      const stats = await adminApi.dashboard();
      syncNavCountsFromStats(stats);
    } catch {
      // Silent background badge refresh
    }
  };

  const loadModule = async (target: ModId) => {
    if (!admin || !canAccess(target)) return;
    setLoading(true);
    setError('');
    try {
      if (target === 'dashboard') {
        const [stats, products, bookings, categories] = await Promise.all([
          adminApi.dashboard(),
          canAccess('products') ? adminApi.products() : Promise.resolve([]),
          canAccess('bookings') ? adminApi.bookings() : Promise.resolve([]),
          canAccess('categories') ? adminApi.categories() : Promise.resolve([]),
        ]);
        syncNavCountsFromStats(stats);
        setDashBundle({ stats, products, bookings, categories });
      } else {
        const loaders: Record<Exclude<ModId, 'dashboard'>, () => Promise<any>> = {
          users: () => adminApi.users(),
          products: () => adminApi.products(),
          categories: adminApi.categories,
          bookings: () => adminApi.bookings(),
          payments: adminApi.payments,
          payouts: adminApi.payouts,
          reports: adminApi.reports,
          reviews: adminApi.reviews,
          banners: adminApi.banners,
          settings: adminApi.settings,
          admins: adminApi.admins,
        };
        const result = await loaders[target]();
        setData(result);
        // Keep sidebar numeric badge instantly accurate even before backend redeploy
        if (target === 'products' && Array.isArray(result)) {
          setNavCounts((prev) => ({ ...prev, products: result.filter((p) => p.status === 'PENDING_APPROVAL').length }));
        } else if (target === 'payments' && Array.isArray(result)) {
          setNavCounts((prev) => ({ ...prev, payments: result.filter((p) => p.depositStatus === 'HELD').length }));
        } else if (target === 'payouts' && Array.isArray(result)) {
          setNavCounts((prev) => ({ ...prev, payouts: result.filter((p) => p.status === 'PENDING' || p.status === 'PROCESSING').length }));
        } else if (target === 'reports' && Array.isArray(result)) {
          setNavCounts((prev) => ({ ...prev, reports: result.filter((r) => r.status === 'OPEN' || r.status === 'UNDER_REVIEW').length }));
        }
        void refreshNavCounts();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (admin) loadModule(mod);
  }, [admin, mod]);

  if (!admin) return <LoginView onSuccess={setAdmin} />;

  const renderContent = () => {
    if (!canAccess(mod)) {
      return (
        <div className="bg-white rounded-2xl border border-ivory-border p-10 text-center max-w-md mx-auto">
          <Lock className="w-8 h-8 text-amberbrand mx-auto mb-2" />
          <div className="font-extrabold text-navy">Permission Restricted</div>
          <p className="text-xs text-navy/60 mt-1">Your role ({admin.role}) cannot access {mod}.</p>
        </div>
      );
    }
    if (loading) return <div className="text-xs text-navy/60 p-6">Loading {mod} from Usrexo-Backend...</div>;
    if (error) {
      return (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-700 font-medium flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => loadModule(mod)} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold">
            Retry
          </button>
        </div>
      );
    }

    if (mod === 'dashboard' && dashBundle) {
      return (
        <DashboardModule
          stats={dashBundle.stats}
          products={dashBundle.products}
          bookings={dashBundle.bookings}
          categories={dashBundle.categories}
          onNavigate={setMod}
        />
      );
    }

    if (mod === 'categories' && Array.isArray(data)) {
      return <CategoriesModule categories={data} onReload={() => loadModule('categories')} />;
    }

    if (mod === 'products' && Array.isArray(data)) {
      return <ProductsModule products={data} onReload={() => loadModule('products')} />;
    }

    if (mod === 'banners' && Array.isArray(data)) {
      return <BannersModule banners={data} onReload={() => loadModule('banners')} />;
    }

    if (mod === 'bookings' && Array.isArray(data)) {
      return <BookingsModule bookings={data} onReload={() => loadModule('bookings')} />;
    }

    if (mod === 'payments' && Array.isArray(data)) {
      return <PaymentsModule payments={data} onReload={() => loadModule('payments')} />;
    }

    if (mod === 'payouts' && Array.isArray(data)) {
      return <PayoutsModule payouts={data} onReload={() => loadModule('payouts')} />;
    }

    if (mod === 'users' && Array.isArray(data)) {
      return <UsersModule users={data} onReload={() => loadModule('users')} />;
    }

    if (mod === 'reports' && Array.isArray(data)) {
      return <ReportsModule reports={data} onReload={() => loadModule('reports')} />;
    }

    if (mod === 'reviews' && Array.isArray(data)) {
      return <ReviewsModule reviews={data} onReload={() => loadModule('reviews')} />;
    }

    if (mod === 'settings' && data) {
      return <SettingsModule settings={data} onReload={() => loadModule('settings')} />;
    }

    if (mod === 'admins' && Array.isArray(data)) {
      return <AdminsModule admins={data} onReload={() => loadModule('admins')} />;
    }

    if (!data) return null;

    if (mod === 'settings') {
      return (
        <div className="bg-white rounded-2xl border border-ivory-border p-5 max-w-2xl space-y-3 shadow-sm">
          <h3 className="text-sm font-extrabold text-navy">Platform Settings (Live DB)</h3>
          <pre className="text-xs bg-ivory p-4 rounded-xl overflow-x-auto">{JSON.stringify(data, null, 2)}</pre>
        </div>
      );
    }

    const list = Array.isArray(data) ? data : [];
    return (
      <div className="bg-white rounded-2xl border border-ivory-border shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-ivory-border flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-navy capitalize">
            {mod} ({list.length})
          </h3>
          <button
            onClick={() => loadModule(mod)}
            className="text-xs font-bold text-amberbrand-deep flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
        <div className="p-4 space-y-2">
          {list.length === 0 ? (
            <div className="text-xs text-navy/55 py-6 text-center">No records found yet.</div>
          ) : (
            list.map((row: any, idx: number) => (
              <div
                key={row.id || idx}
                className="p-3 rounded-xl bg-ivory border border-ivory-border text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-navy">{row.name || row.title || row.code || row.reason || row.id}</div>
                  <div className="text-[11px] text-navy/60">
                    {row.email || row.phone || row.location || row.description || row.booking?.code || ''}
                  </div>
                </div>
                {row.status && (
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(row.status)}`}>
                    {row.status}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const sidebar = (
    <div className="flex flex-col h-full bg-navy text-white">
      <div className="px-4 py-5 border-b border-white/10">
        <img src="/images/usrexo-logo-dark.png" alt="Usrexo" className="h-7 object-contain" />
        <div className="text-[9px] font-bold uppercase tracking-widest text-amberbrand mt-1.5">Admin Console</div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = mod === n.id;
          const badgeCount =
            n.id === 'products'
              ? navCounts.products
              : n.id === 'payments'
              ? navCounts.payments
              : n.id === 'payouts'
              ? navCounts.payouts
              : n.id === 'reports'
              ? navCounts.reports
              : 0;
          return (
            <button
              key={n.id}
              onClick={() => {
                setMod(n.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                active ? 'bg-amberbrand text-white' : 'text-white/75 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate flex-1 text-left">{n.label}</span>
              {badgeCount > 0 && (
                <span
                  className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-extrabold inline-flex items-center justify-center ${
                    active ? 'bg-white text-amberbrand-deep' : 'bg-amberbrand text-white'
                  }`}
                >
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/10">
        <button
          onClick={() => {
            clearAdminSession();
            setAdmin(null);
          }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">{sidebar}</aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-60 h-full">{sidebar}</div>
          <div className="flex-1 bg-navy/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-ivory-border px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl bg-ivory">
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <h1 className="text-base font-extrabold text-navy capitalize">{mod}</h1>
          </div>
          <div className="text-xs font-bold text-navy/70">
            {(() => {
              const roleLabel = admin.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin';
              return String(admin.name || '').toLowerCase().includes(roleLabel.toLowerCase())
                ? admin.name
                : `${admin.name} (${roleLabel})`;
            })()}
          </div>
        </header>
        <main className="p-4 sm:p-6 flex-1">{renderContent()}</main>
      </div>
    </div>
  );
}
