import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Search, Package, Edit3, Trash2, MoreVertical } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useStoreProducts, type StoreProduct } from "@/lib/store-session";

export const Route = createFileRoute("/dashboard/products")({
  head: () => ({
    meta: [
      { title: "Produits | T-Shop Vendeur" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProductsPage,
});

function statusPill(s: StoreProduct["status"]) {
  const cls = {
    actif: "bg-green-100 text-green-800",
    brouillon: "bg-neutral-200 text-neutral-700",
    rupture: "bg-red-100 text-red-800",
  }[s];
  const label = { actif: "Actif", brouillon: "Brouillon", rupture: "Rupture" }[s];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}>{label}</span>
  );
}

function ProductsPage() {
  const { products } = useStoreProducts();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StoreProduct["status"]>("all");

  const filtered = products.filter((p) => {
    const matchQ = p.name.toLowerCase().includes(query.toLowerCase());
    const matchF = filter === "all" || p.status === filter;
    return matchQ && matchF;
  });

  return (
    <DashboardLayout
      title="Produits"
      subtitle={`${products.length} produit${products.length > 1 ? "s" : ""} dans votre catalogue`}
      actions={
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Ajouter un produit</span>
          <span className="sm:hidden">Ajouter</span>
        </button>
      }
    >
      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 sm:w-72">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            type="search"
            placeholder="Rechercher un produit…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-lg border border-neutral-200 bg-white p-1">
          {(["all", "actif", "brouillon", "rupture"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === k
                  ? "bg-primary text-primary-foreground"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {k === "all" ? "Tous" : k === "actif" ? "Actifs" : k === "brouillon" ? "Brouillons" : "Ruptures"}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[1fr_100px_100px_100px_120px_60px] items-center gap-4 border-b border-neutral-100 bg-neutral-50 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 md:grid">
          <div>Produit</div>
          <div>Prix</div>
          <div>Stock</div>
          <div>Ventes</div>
          <div>Statut</div>
          <div></div>
        </div>
        <div className="divide-y divide-neutral-100">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="grid grid-cols-2 items-center gap-3 px-5 py-4 md:grid-cols-[1fr_100px_100px_100px_120px_60px] md:gap-4"
            >
              <div className="col-span-2 flex items-center gap-3 md:col-span-1">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-400">
                  <Package className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-secondary">{p.name}</p>
                  <p className="truncate text-[11px] text-neutral-500">{p.category}</p>
                </div>
              </div>
              <div className="text-sm font-bold text-secondary md:text-sm">
                <span className="text-[10px] font-normal text-neutral-500 md:hidden">Prix : </span>
                {p.price} DT
              </div>
              <div className="text-sm text-secondary">
                <span className="text-[10px] font-normal text-neutral-500 md:hidden">Stock : </span>
                {p.stock}
              </div>
              <div className="text-sm text-secondary">
                <span className="text-[10px] font-normal text-neutral-500 md:hidden">Ventes : </span>
                {p.sales}
              </div>
              <div>{statusPill(p.status)}</div>
              <div className="col-span-2 flex justify-end gap-1 md:col-span-1">
                <button
                  aria-label="Modifier"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-primary"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  aria-label="Supprimer"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  aria-label="Plus"
                  className="hidden h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 md:flex"
                >
                  <MoreVertical className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <Package className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-secondary">Aucun produit trouvé</p>
              <p className="mt-1 text-xs text-neutral-500">
                Essayez de modifier vos filtres ou ajoutez un nouveau produit.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
