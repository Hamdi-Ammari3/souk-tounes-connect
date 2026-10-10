import { useMemo, useState } from "react";
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Store as StoreIcon,
  Star,
  Phone,
  MessageCircle,
  MapPin,
  ShieldCheck,
  Truck,
  Package,
  Users,
  Clock,
  BadgeCheck,
  Heart,
  Share2,
  Search,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { getStore, type Product } from "@/lib/categories";

export const Route = createFileRoute("/store/$slug")({
  loader: ({ params }) => {
    const store = getStore(params.slug);
    if (!store) throw notFound();
    return { store };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Boutique introuvable — T-Shop" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { store } = loaderData;
    const title = `${store.name} — Boutique T-Shop`;
    const description = `${store.tagline}. ${store.productCount} produits · ${store.rating.toFixed(1)}/5 étoiles · Livraison en Tunisie.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: StorePage,
  notFoundComponent: StoreNotFound,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-sm text-muted-foreground">{error instanceof Error ? error.message : "Une erreur est survenue."}</div>
  ),
});

function StoreNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header isLoggedIn={false} />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Boutique introuvable</h1>
        <p className="mt-2 text-muted-foreground">
          Cette boutique n'existe pas ou n'est plus active sur T-Shop.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Retour à l'accueil
        </Link>
      </div>
      <Footer />
    </div>
  );
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${n}`;
}

function StorePage() {
  const { store } = Route.useLoaderData();
  const [activeCat, setActiveCat] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [followed, setFollowed] = useState(false);

  const filtered = useMemo(() => {
    let list: Product[] = store.products;
    if (activeCat !== "all") {
      list = list.filter((p) => p.id.startsWith(`${activeCat}-`));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    return list;
  }, [store.products, activeCat, query]);

  const initials = store.name
    .split(/\s+/)
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();


  return (
    <div className="min-h-screen bg-muted/30">
      <Header isLoggedIn={false} />

      {/* Breadcrumb */}
      <div className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-3 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Accueil</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="hover:text-primary">Boutiques</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="line-clamp-1 font-medium text-foreground">{store.name}</span>
        </nav>
      </div>

      {/* Store header / cover */}
      <section className="relative overflow-hidden bg-secondary text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-8 md:py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4 md:items-center">
              {/* Logo */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-3xl font-black text-primary-foreground shadow-lg ring-4 ring-white/10 md:h-24 md:w-24 md:text-4xl">
                {initials}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold leading-tight md:text-3xl">
                    {store.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                    <BadgeCheck className="h-3.5 w-3.5" /> Vérifié
                  </span>
                </div>
                <p className="mt-1 text-sm text-white/80">{store.tagline}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    {store.rating.toFixed(1)}
                    <span className="ml-1 font-normal text-white/70">
                      ({formatCount(store.reviews)} avis)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-white/80">
                    <Package className="h-4 w-4 text-primary" />
                    {store.productCount} produits
                  </span>
                  <span className="inline-flex items-center gap-1 text-white/80">
                    <Users className="h-4 w-4 text-primary" />
                    {formatCount(store.followers)} abonnés
                  </span>
                  <span className="inline-flex items-center gap-1 text-white/80">
                    <MapPin className="h-4 w-4 text-primary" />
                    {store.city}, Tunisie
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${store.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-primary/90"
              >
                <Phone className="h-4 w-4" /> Appeler
              </a>
              <a
                href={`https://wa.me/${store.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#25D366]/90"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <button
                onClick={() => setFollowed((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                  followed
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-white/25 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                <Heart className={`h-4 w-4 ${followed ? "fill-primary" : ""}`} />
                {followed ? "Suivi" : "Suivre"}
              </button>
              <button
                aria-label="Partager"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <div className="border-b bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-4 text-sm md:grid-cols-4">
          <TrustItem icon={<ShieldCheck className="h-4 w-4" />} label="Vendeur vérifié" value="Identité confirmée" />
          <TrustItem icon={<Clock className="h-4 w-4" />} label="Taux de réponse" value={`${store.responseRate}%`} />
          <TrustItem icon={<Truck className="h-4 w-4" />} label="Livraison" value="Toute la Tunisie" />
          <TrustItem icon={<StoreIcon className="h-4 w-4" />} label="Sur T-Shop depuis" value={`${store.founded}`} />
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar: About + Contact + Categories */}
          <aside className="w-full shrink-0 space-y-4 lg:w-72">
            <div className="rounded-xl bg-white p-4 ring-1 ring-black/5">
              <h2 className="text-sm font-bold text-foreground">À propos</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {store.description}
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 ring-1 ring-black/5">
              <h2 className="mb-3 text-sm font-bold text-foreground">Contact</h2>
              <a
                href={`tel:${store.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 rounded-lg border border-input p-3 transition hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Téléphone</p>
                  <p className="truncate text-sm font-semibold text-foreground">{store.phone}</p>
                </div>
              </a>
              <a
                href={`https://wa.me/${store.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center gap-3 rounded-lg border border-input p-3 transition hover:border-[#25D366]/50 hover:bg-[#25D366]/5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]/10 text-[#25D366]">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">WhatsApp</p>
                  <p className="truncate text-sm font-semibold text-foreground">{store.phone}</p>
                </div>
              </a>
              <div className="mt-2 flex items-center gap-3 rounded-lg p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Adresse</p>
                  <p className="text-sm font-semibold text-foreground">{store.city}, Tunisie</p>
                </div>
              </div>
            </div>

            {store.categories.length > 0 && (
              <div className="rounded-xl bg-white p-4 ring-1 ring-black/5">
                <h2 className="mb-3 text-sm font-bold text-foreground">Catégories</h2>
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveCat("all")}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                      activeCat === "all"
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-foreground hover:bg-accent"
                    }`}
                  >
                    <span>Tous les produits</span>
                    <span className="text-xs text-muted-foreground">{store.productCount}</span>
                  </button>
                  {store.categories.map((c: { slug: string; name: string; count: number }) => (
                    <button
                      key={c.slug}
                      onClick={() => setActiveCat(c.slug)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                        activeCat === c.slug
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-foreground hover:bg-accent"
                      }`}
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="text-xs text-muted-foreground">{c.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Products */}
          <section className="flex-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-black/5">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{filtered.length}</span> produit
                {filtered.length > 1 ? "s" : ""}
                {activeCat !== "all" && " dans cette catégorie"}
              </p>
              <div className="flex items-center overflow-hidden rounded-full bg-muted">
                <Search className="ml-3 h-4 w-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher dans la boutique"
                  className="w-56 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-xl bg-white p-10 text-center ring-1 ring-black/5">
                <Package className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-3 text-sm font-semibold text-foreground">Aucun produit trouvé</p>
                <p className="text-sm text-muted-foreground">Essayez une autre recherche ou catégorie.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function TrustItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}
