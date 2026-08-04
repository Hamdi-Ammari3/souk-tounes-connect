import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  LogOut,
  Store as StoreIcon,
  Globe,
  ExternalLink,
  Zap,
  Truck,
} from "lucide-react";
import { useStoreSession, signOutStore } from "@/lib/store-session";

const navItems = [
  { to: "/dashboard", label: "Vue d'ensemble", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/products", label: "Produits", icon: Package, exact: false },
  { to: "/dashboard/orders", label: "Commandes", icon: ShoppingBag, exact: false },
  { to: "/dashboard/shipping", label: "Livraison", icon: Truck, exact: false },
  { to: "/dashboard/settings", label: "Paramètres", icon: Settings, exact: false },
];

export function DashboardLayout({ children, title, subtitle, actions }: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const { session, hydrated } = useStoreSession();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (hydrated && !session) {
      navigate({ to: "/sell" });
    }
  }, [hydrated, session, navigate]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="text-sm text-neutral-500">Chargement…</div>
      </div>
    );
  }

  if (!session) return null;

  const quotaLeft = Math.max(0, session.quotaTotal - session.quotaUsed);
  const quotaPct = Math.min(100, (session.quotaUsed / session.quotaTotal) * 100);
  const domain = `${session.slug}.tunyshop.com`;

  const handleSignOut = () => {
    signOutStore();
    navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-white lg:flex">
        <div className="border-b border-neutral-200 p-5">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-black text-xl">
              T
            </span>
            <span className="text-lg font-bold text-secondary">-Shop</span>
            <span className="ml-1 rounded-md bg-secondary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
              Vendeur
            </span>
          </Link>
        </div>

        {/* Store card */}
        <div className="border-b border-neutral-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-lg font-black text-white">
              {session.logo ? (
                <img src={session.logo} alt="" className="h-full w-full object-cover" />
              ) : (
                <span>{(session.name[0] || "T").toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-secondary">{session.name}</p>
              <a
                href={`https://${domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 truncate text-[11px] text-neutral-500 hover:text-primary"
              >
                <Globe className="h-3 w-3 shrink-0" />
                <span className="truncate">{domain}</span>
                <ExternalLink className="h-2.5 w-2.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-secondary hover:bg-neutral-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Quota widget */}
        <div className="border-t border-neutral-200 p-4">
          <div className="rounded-xl bg-gradient-to-br from-primary/10 to-secondary/5 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-secondary">
              <Zap className="h-3.5 w-3.5 text-primary" />
              Quota commandes
            </div>
            <p className="text-2xl font-black text-secondary">
              {quotaLeft}
              <span className="text-sm font-normal text-neutral-500">/{session.quotaTotal}</span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${100 - quotaPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-neutral-500">
              {quotaLeft > 0 ? "commandes gratuites restantes" : "quota épuisé — passez au plan Pro"}
            </p>
          </div>

          <button
            onClick={handleSignOut}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
          <div className="flex items-center gap-3 px-4 py-3 md:px-6">
            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-black text-lg">
                T
              </span>
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-bold text-secondary md:text-xl">{title}</h1>
              {subtitle && (
                <p className="truncate text-xs text-neutral-500">{subtitle}</p>
              )}
            </div>
            {actions}
            <a
              href={`https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary md:inline-flex"
            >
              <StoreIcon className="h-3.5 w-3.5" />
              Voir ma boutique
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Mobile nav */}
          <div className="flex gap-1 overflow-x-auto border-t border-neutral-100 px-4 py-1.5 lg:hidden">
            {navItems.map((item) => {
              const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                    active ? "bg-primary text-primary-foreground" : "text-secondary hover:bg-neutral-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
