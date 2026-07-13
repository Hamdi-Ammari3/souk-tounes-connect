import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ShoppingBag, Phone, MapPin, Eye } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useStoreOrders, type StoreOrder } from "@/lib/store-session";

export const Route = createFileRoute("/dashboard/orders")({
  head: () => ({
    meta: [
      { title: "Commandes | T-Shop Vendeur" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrdersPage,
});

const statusMeta: Record<StoreOrder["status"], { label: string; cls: string }> = {
  "en-attente": { label: "En attente", cls: "bg-amber-100 text-amber-800" },
  confirmee: { label: "Confirmée", cls: "bg-blue-100 text-blue-800" },
  expediee: { label: "Expédiée", cls: "bg-purple-100 text-purple-800" },
  livree: { label: "Livrée", cls: "bg-green-100 text-green-800" },
  annulee: { label: "Annulée", cls: "bg-neutral-200 text-neutral-600" },
};

function timeAgo(ts: number) {
  const diff = Math.max(0, Date.now() - ts);
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "à l'instant";
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  return `il y a ${d} j`;
}

function OrdersPage() {
  const { orders } = useStoreOrders();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StoreOrder["status"]>("all");

  const filtered = orders
    .filter((o) => {
      const q = query.toLowerCase();
      const matchQ =
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q);
      const matchF = filter === "all" || o.status === filter;
      return matchQ && matchF;
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  const counts = {
    all: orders.length,
    "en-attente": orders.filter((o) => o.status === "en-attente").length,
    confirmee: orders.filter((o) => o.status === "confirmee").length,
    expediee: orders.filter((o) => o.status === "expediee").length,
    livree: orders.filter((o) => o.status === "livree").length,
    annulee: orders.filter((o) => o.status === "annulee").length,
  };

  return (
    <DashboardLayout
      title="Commandes"
      subtitle={`${orders.length} commande${orders.length > 1 ? "s" : ""} reçue${orders.length > 1 ? "s" : ""}`}
    >
      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 sm:w-96">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            type="search"
            placeholder="Rechercher par ID, client ou produit…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-lg border border-neutral-200 bg-white p-1">
          {(["all", "en-attente", "confirmee", "expediee", "livree", "annulee"] as const).map((k) => {
            const label = k === "all" ? "Toutes" : statusMeta[k].label;
            return (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === k
                    ? "bg-primary text-primary-foreground"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {label} <span className="opacity-60">({counts[k]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="divide-y divide-neutral-100">
          {filtered.map((o) => (
            <div key={o.id} className="p-4 md:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-secondary">{o.id}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta[o.status].cls}`}
                    >
                      {statusMeta[o.status].label}
                    </span>
                    <span className="text-[11px] text-neutral-500">{timeAgo(o.createdAt)}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-secondary">
                    {o.qty}× {o.productName}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500">
                    <span className="font-medium text-secondary">{o.customer}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {o.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {o.phone}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                  <p className="text-lg font-black text-secondary">{o.total} DT</p>
                  <button className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary">
                    <Eye className="h-3.5 w-3.5" /> Détails
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-secondary">Aucune commande</p>
              <p className="mt-1 text-xs text-neutral-500">
                Vos futures commandes apparaîtront ici.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
