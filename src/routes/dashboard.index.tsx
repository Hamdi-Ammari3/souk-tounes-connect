import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Package,
  ShoppingBag,
  Clock,
  TrendingUp,
  CheckCircle2,
  Star,
  Zap,
  ArrowUpRight,
  Wallet,
  Users,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useStoreSession, useStoreOrders, useStoreProducts } from "@/lib/store-session";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      {
            "title": "Tableau de bord — T-Shop Vendeur"
      },
      {
            "name": "description",
            "content": "Retrouvez les statistiques et les informations de votre boutique T-Shop."
      },
      {
            "property": "og:title",
            "content": "Tableau de bord — T-Shop Vendeur"
      },
      {
            "property": "og:description",
            "content": "Retrouvez les statistiques et les informations de votre boutique T-Shop."
      },
      {
            "property": "og:type",
            "content": "website"
      },
      {
            "name": "twitter:card",
            "content": "summary_large_image"
      },
      {
            "name": "robots",
            "content": "noindex"
      }
],
  }),
  component: DashboardHome,
});

function statusLabel(s: string) {
  return {
    "en-attente": "En attente",
    confirmee: "Confirmée",
    expediee: "Expédiée",
    livree: "Livrée",
    annulee: "Annulée",
  }[s] || s;
}

function statusClass(s: string) {
  return {
    "en-attente": "bg-amber-100 text-amber-800",
    confirmee: "bg-blue-100 text-blue-800",
    expediee: "bg-purple-100 text-purple-800",
    livree: "bg-green-100 text-green-800",
    annulee: "bg-neutral-200 text-neutral-600",
  }[s] || "bg-neutral-100 text-neutral-700";
}

function DashboardHome() {
  const { session } = useStoreSession();
  const { orders } = useStoreOrders();
  const { products } = useStoreProducts();

  if (!session) return null;

  const done = orders.filter((o) => o.status === "livree").length;
  const pending = orders.filter((o) => o.status === "en-attente").length;
  const shipping = orders.filter((o) => o.status === "confirmee" || o.status === "expediee").length;
  const revenue = orders
    .filter((o) => o.status === "livree" || o.status === "expediee" || o.status === "confirmee")
    .reduce((s, o) => s + o.total, 0);
  const activeProducts = products.filter((p) => p.status === "actif").length;

  const stats = [
    {
      label: "Produits actifs",
      value: activeProducts,
      hint: `${products.length} au total`,
      icon: Package,
      tint: "bg-blue-50 text-primary",
    },
    {
      label: "Commandes livrées",
      value: done,
      hint: "Toutes catégories",
      icon: CheckCircle2,
      tint: "bg-green-50 text-green-600",
    },
    {
      label: "En attente",
      value: pending,
      hint: pending > 0 ? "À traiter" : "Aucune commande",
      icon: Clock,
      tint: "bg-amber-50 text-amber-600",
    },
    {
      label: "Revenu total",
      value: `${revenue} DT`,
      hint: `${shipping} en cours`,
      icon: Wallet,
      tint: "bg-secondary/10 text-secondary",
    },
  ];

  const recent = [...orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const topProducts = [...products].sort((a, b) => b.sales - a.sales).slice(0, 4);
  const quotaLeft = Math.max(0, session.quotaTotal - session.quotaUsed);

  return (
    <DashboardLayout
      title={`Bonjour, ${session.name} 👋`}
      subtitle="Voici un aperçu de votre activité aujourd'hui"
    >
      {/* Quota banner */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-neutral-200 bg-gradient-to-r from-primary to-secondary p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
              <Zap className="h-3 w-3" /> Quota commandes
            </div>
            <p className="text-3xl font-black">
              {quotaLeft}
              <span className="text-lg font-normal opacity-70">/{session.quotaTotal}</span>
              <span className="ml-2 text-sm font-normal opacity-90">commandes gratuites restantes</span>
            </p>
            <p className="mt-1 text-xs opacity-80">
              Chaque commande reçue consomme 1 unité de votre quota gratuit.
            </p>
          </div>
          <div className="flex flex-col gap-2 md:items-end">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/20 md:w-64">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${(quotaLeft / session.quotaTotal) * 100}%` }}
              />
            </div>
            <button className="inline-flex items-center gap-1 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-white/90">
              Passer au plan Pro <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-neutral-500">{s.label}</p>
                  <p className="mt-2 text-2xl font-black text-secondary">{s.value}</p>
                  <p className="mt-1 text-[11px] text-neutral-500">{s.hint}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tint}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <div className="lg:col-span-2 rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-secondary">Commandes récentes</h2>
              <p className="text-xs text-neutral-500">Les 5 dernières commandes reçues</p>
            </div>
            <Link
              to="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Voir tout <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {recent.map((o) => (
              <div key={o.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-secondary">{o.productName}</p>
                  <p className="truncate text-[11px] text-neutral-500">
                    {o.id} · {o.customer} · {o.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-secondary">{o.total} DT</p>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusClass(
                      o.status,
                    )}`}
                  >
                    {statusLabel(o.status)}
                  </span>
                </div>
              </div>
            ))}
            {recent.length === 0 && (
              <div className="py-10 text-center text-sm text-neutral-500">
                Aucune commande pour le moment.
              </div>
            )}
          </div>
        </div>

        {/* Top products */}
        <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-secondary">Top produits</h2>
              <p className="text-xs text-neutral-500">Par ventes</p>
            </div>
            <Link
              to="/dashboard/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Gérer <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-secondary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-secondary">{p.name}</p>
                  <p className="text-[11px] text-neutral-500">{p.price} DT · {p.stock} en stock</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-secondary">
                  <TrendingUp className="h-3 w-3 text-green-600" />
                  {p.sales}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Info tiles */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <InfoTile icon={Star} label="Note boutique" value="Nouveau" hint="Complétez vos premières ventes" />
        <InfoTile icon={Users} label="Abonnés" value={0} hint="Partagez votre boutique" />
        <InfoTile icon={TrendingUp} label="Taux de conversion" value="—" hint="Disponible après 10 commandes" />
      </div>
    </DashboardLayout>
  );
}

function InfoTile({ icon: Icon, label, value, hint }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs text-neutral-500">{label}</p>
          <p className="text-lg font-bold text-secondary">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-neutral-500">{hint}</p>
    </div>
  );
}
