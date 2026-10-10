import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { getCategory, getProducts } from "@/lib/categories";

export const Route = createFileRoute("/category/$slug")({
  loader: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) throw notFound();
    return { category, products: getProducts(params.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Catégorie introuvable — T-Shop" }, { name: "robots", content: "noindex" }] };
    }
    const { category } = loaderData;
    const title = `${category.name} — T-Shop`;
    return {
      meta: [
        { title },
        { name: "description", content: category.tagline },
        { property: "og:title", content: title },
        { property: "og:description", content: category.tagline },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CategoryPage,
  notFoundComponent: CategoryNotFound,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-sm text-muted-foreground">{error instanceof Error ? error.message : "Une erreur est survenue."}</div>
  ),
});

function CategoryNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header isLoggedIn={false} />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Catégorie introuvable</h1>
        <p className="mt-2 text-muted-foreground">Cette catégorie n'existe pas ou a été retirée.</p>
        <Link to="/" className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          Retour à l'accueil
        </Link>
      </div>
      <Footer />
    </div>
  );
}

const sortOptions = ["Pertinence", "Prix croissant", "Prix décroissant", "Meilleures notes", "Nouveautés"];

function CategoryPage() {
  const { category, products } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-muted/30">
      <Header isLoggedIn={false} />

      {/* Breadcrumb */}
      <div className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-3 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Accueil</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="hover:text-primary">Catégories</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-foreground">{category.name}</span>
        </nav>
      </div>

      {/* Hero banner */}
      <section className="relative overflow-hidden border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Catégorie
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-foreground md:text-3xl">
              {category.name}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{category.tagline}</p>
          </div>
          <div className="hidden h-24 w-40 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/5 md:block">
            <img src={category.image} alt={category.name} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar filters */}
          <aside className="w-full shrink-0 lg:w-64">
            <div className="sticky top-4 rounded-xl bg-white p-4 ring-1 ring-black/5">
              <div className="mb-3 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">Filtres</h2>
              </div>

              <FilterGroup title="Prix (DT)">
                {["Moins de 50", "50 - 150", "150 - 500", "500 - 1000", "Plus de 1000"].map((p) => (
                  <FilterCheckbox key={p} label={p} />
                ))}
              </FilterGroup>

              <FilterGroup title="Note client">
                {[4, 3, 2].map((r) => (
                  <FilterCheckbox key={r} label={`${r} étoiles & plus`} />
                ))}
              </FilterGroup>

              <FilterGroup title="Livraison">
                <FilterCheckbox label="Livraison rapide" />
                <FilterCheckbox label="Gratuite" />
              </FilterGroup>

              <FilterGroup title="Vendeur" last>
                {["ElectroPro", "TunisMode", "MaisonPlus", "StoreTN"].map((s) => (
                  <FilterCheckbox key={s} label={s} />
                ))}
              </FilterGroup>
            </div>
          </aside>

          {/* Products */}
          <section className="flex-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-black/5">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{products.length}</span> produits trouvés
              </p>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Trier par :</span>
                <select className="rounded-md border border-input bg-background px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary">
                  {sortOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p: import("@/lib/categories").Product, i: number) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button className="rounded-lg border border-input bg-white px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-accent">
                Voir plus de produits
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function FilterGroup({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={last ? "" : "mb-4 border-b pb-4"}>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-foreground">{title}</h3>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function FilterCheckbox({ label }: { label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
      <input type="checkbox" className="h-4 w-4 rounded border-input accent-primary" />
      <span>{label}</span>
    </label>
  );
}
