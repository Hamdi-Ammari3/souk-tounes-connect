import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Plus,
  Search,
  Package,
  Edit3,
  Trash2,
  ChevronDown,
  Layers,
  Boxes,
  AlertTriangle,
  X,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import {
  useStoreProducts,
  deleteStoreProduct,
  updateStoreProduct,
  type StoreProduct,
} from "@/lib/store-session";
import { categories } from "@/lib/categories";

export const Route = createFileRoute("/dashboard/products")({
  head: () => ({
    meta: [
      {
            "title": "Produits — T-Shop Vendeur"
      },
      {
            "name": "description",
            "content": "Gérez les produits, les variantes et les stocks de votre boutique T-Shop."
      },
      {
            "property": "og:title",
            "content": "Produits — T-Shop Vendeur"
      },
      {
            "property": "og:description",
            "content": "Gérez les produits, les variantes et les stocks de votre boutique T-Shop."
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
  component: ProductsPage,
});

function categoryImage(name: string): string | undefined {
  return categories.find((c) => c.name === name || c.name.startsWith(name))?.image;
}

function statusPill(s: StoreProduct["status"]) {
  const cls = {
    actif: "bg-green-100 text-green-800",
    brouillon: "bg-neutral-200 text-neutral-700",
    rupture: "bg-red-100 text-red-800",
  }[s];
  const label = { actif: "Actif", brouillon: "Brouillon", rupture: "Rupture" }[s];
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}>{label}</span>;
}

function stockBadge(stock: number) {
  if (stock === 0) return <span className="text-xs font-semibold text-red-600">Rupture</span>;
  if (stock <= 5)
    return <span className="text-xs font-semibold text-amber-600">{stock} restants</span>;
  return <span className="text-xs font-semibold text-secondary">{stock} en stock</span>;
}

function ProductsPage() {
  const { products } = useStoreProducts();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StoreProduct["status"]>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<StoreProduct | null>(null);
  const [editing, setEditing] = useState<StoreProduct | null>(null);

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
              {k === "all"
                ? "Tous"
                : k === "actif"
                  ? "Actifs"
                  : k === "brouillon"
                    ? "Brouillons"
                    : "Ruptures"}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((p) => {
          const img = categoryImage(p.category);
          const isOpen = expanded === p.id;
          const hasDetails = !!(p.variants?.length || p.lots?.length);
          return (
            <div
              key={p.id}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                {/* Image */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 text-neutral-400">
                  {img ? (
                    <img src={img} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <Package className="h-6 w-6" />
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-secondary">{p.name}</p>
                    {statusPill(p.status)}
                  </div>
                  <p className="mt-0.5 text-[11px] text-neutral-500">{p.category}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-black text-primary">{p.price} DT</span>
                    {stockBadge(p.stock)}
                    <span className="text-neutral-500">{p.sales} vendus</span>
                    {p.variants?.length ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary/5 px-2 py-0.5 text-[10px] font-semibold text-secondary">
                        <Layers className="h-3 w-3" />
                        {p.variants.length} variante{p.variants.length > 1 ? "s" : ""}
                      </span>
                    ) : null}
                    {p.lots?.length ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        <Boxes className="h-3 w-3" />
                        {p.lots.length} lot{p.lots.length > 1 ? "s" : ""}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {hasDetails && (
                    <button
                      onClick={() => setExpanded(isOpen ? null : p.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-[11px] font-semibold text-secondary hover:border-primary hover:text-primary"
                    >
                      Détails
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                  <button
                    onClick={() => setEditing(p)}
                    aria-label="Modifier"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-500 hover:border-primary hover:text-primary"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setToDelete(p)}
                    aria-label="Supprimer"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-500 hover:border-red-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Variants & lots */}
              {isOpen && (
                <div className="grid gap-4 border-t border-neutral-100 bg-neutral-50 p-4 md:grid-cols-2">
                  {p.variants?.length ? (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        <Layers className="h-3.5 w-3.5 text-secondary" />
                        Variantes
                      </p>
                      <div className="divide-y divide-neutral-100 overflow-hidden rounded-xl border border-neutral-200 bg-white">
                        {p.variants.map((v) => (
                          <div key={v.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                            <span className="min-w-0 truncate text-xs text-secondary">{v.label}</span>
                            <span className="flex shrink-0 items-center gap-3">
                              <span className="text-xs font-bold text-secondary">{v.price} DT</span>
                              {stockBadge(v.stock)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {p.lots?.length ? (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        <Boxes className="h-3.5 w-3.5 text-primary" />
                        Lots
                      </p>
                      <div className="divide-y divide-neutral-100 overflow-hidden rounded-xl border border-neutral-200 bg-white">
                        {p.lots.map((l) => (
                          <div key={l.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                            <span className="min-w-0 truncate text-xs text-secondary">
                              {l.label}
                              <span className="ml-1 text-[10px] text-neutral-500">
                                ({l.qty} unités · {(l.price / l.qty).toFixed(1)} DT/u)
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-3">
                              <span className="text-xs font-bold text-secondary">{l.price} DT</span>
                              {stockBadge(l.stock)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-neutral-200 bg-white py-16 text-center shadow-sm">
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

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-secondary">Modifier le produit</h2>
                <p className="text-xs text-neutral-500">{editing.name}</p>
              </div>
              <button
                onClick={() => setEditing(null)}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                updateStoreProduct(editing.id, {
                  name: editing.name,
                  price: editing.price,
                  stock: editing.stock,
                  status: editing.status,
                });
                setEditing(null);
              }}
            >
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-secondary">Nom</span>
                <input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-secondary">Prix (DT)</span>
                  <input
                    type="number"
                    min={0}
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-secondary">Stock</span>
                  <input
                    type="number"
                    min={0}
                    value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-secondary">Statut</span>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as StoreProduct["status"] })
                  }
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  <option value="actif">Actif</option>
                  <option value="brouillon">Brouillon</option>
                  <option value="rupture">Rupture</option>
                </select>
              </label>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 rounded-lg border border-neutral-300 py-2 text-sm font-semibold text-secondary hover:bg-neutral-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold text-secondary">Supprimer ce produit ?</h2>
            <p className="mt-1 text-xs text-neutral-500">
              « {toDelete.name} » sera retiré définitivement de votre boutique.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setToDelete(null)}
                className="flex-1 rounded-lg border border-neutral-300 py-2 text-sm font-semibold text-secondary hover:bg-neutral-50"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  deleteStoreProduct(toDelete.id);
                  setToDelete(null);
                }}
                className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
