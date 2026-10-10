import { useState } from "react";
import { createFileRoute, notFound, Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  Star,
  ShoppingCart,
  Zap,
  Store,
  Truck,
  ShieldCheck,
  RotateCcw,
  Minus,
  Plus,
  Heart,
  Share2,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { getProduct, getSimilarProducts, sellerSlug, type Product } from "@/lib/categories";
import { addToCart } from "@/lib/cart";


export const Route = createFileRoute("/product/$slug/$id")({
  loader: ({ params }) => {
    const result = getProduct(params.slug, `${params.slug}-${params.id}`);
    if (!result) throw notFound();
    const similar = getSimilarProducts(params.slug, result.product.id, 6);
    return { ...result, similar };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Produit introuvable — T-Shop" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { product, category } = loaderData;
    const title = `${product.name} — ${category.name} — T-Shop`;
    const description = `${product.name} vendu par ${product.seller}. ${product.rating.toFixed(1)}/5 étoiles.`;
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
  component: ProductPage,
  notFoundComponent: ProductNotFound,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-sm text-muted-foreground">{error instanceof Error ? error.message : "Une erreur est survenue."}</div>
  ),
});

function ProductNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header isLoggedIn={false} />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Produit introuvable</h1>
        <p className="mt-2 text-muted-foreground">
          Ce produit n'existe pas ou n'est plus disponible.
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

const tiles = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];
const colorVariants = ["Noir", "Blanc", "Bleu", "Rouge"];
const sizeVariants = ["S", "M", "L", "XL"];

function formatPrice(v: number) {
  return `${v.toFixed(v % 1 === 0 ? 0 : 3)} DT`;
}

function ProductPage() {
  const { product, category, similar } = Route.useLoaderData();
  const navigate = useNavigate();
  const [activeTile, setActiveTile] = useState(0);
  const [color, setColor] = useState(colorVariants[0]);
  const [size, setSize] = useState(sizeVariants[1]);
  const [qty, setQty] = useState(1);

  const handleAdd = () => addToCart(category.slug, product.id, qty);
  const handleBuyNow = () => {
    addToCart(category.slug, product.id, qty);
    navigate({ to: "/cart" });
  };

  const stock = 20 + (product.bought % 80);
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const total = product.price * qty;

  return (
    <div className="min-h-screen bg-muted/30">
      <Header isLoggedIn={false} />

      {/* Breadcrumb */}
      <div className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-3 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Accueil
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            to="/category/$slug"
            params={{ slug: category.slug }}
            className="hover:text-primary"
          >
            {category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="line-clamp-1 font-medium text-foreground">{product.name}</span>
        </nav>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Gallery */}
          <section className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
              <div className="relative aspect-square overflow-hidden bg-muted">
                <img
                  src={product.image}
                  alt={product.name}
                  className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover"
                  style={{ objectPosition: tiles[activeTile] }}
                />
                {product.badge && (
                  <span className="absolute left-3 top-3 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow">
                    {product.badge}
                  </span>
                )}
                {discount > 0 && (
                  <span className="absolute right-3 top-3 rounded-md bg-black px-2.5 py-1 text-xs font-bold text-white shadow">
                    -{discount}%
                  </span>
                )}
              </div>
              <div className="flex gap-2 p-3">
                {tiles.map((t, i) => (
                  <button
                    key={t}
                    onClick={() => setActiveTile(i)}
                    aria-label={`Vue ${i + 1}`}
                    className={`relative h-16 w-16 overflow-hidden rounded-lg ring-2 transition ${
                      activeTile === i ? "ring-primary" : "ring-black/5 hover:ring-primary/40"
                    }`}
                  >
                    <img
                      src={product.image}
                      alt=""
                      className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover"
                      style={{ objectPosition: t }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Details */}
          <section className="lg:col-span-4">
            <div className="rounded-xl bg-white p-5 ring-1 ring-black/5">
              <h1 className="text-xl font-extrabold leading-tight text-foreground md:text-2xl">
                {product.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                  {product.rating.toFixed(1)}
                  <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                </span>
                <span className="text-muted-foreground">
                  {product.reviews} avis · {product.bought}+ achetés
                </span>
              </div>

              <div className="mt-4 border-t pt-4">
                <div className="flex items-end gap-3">
                  <span className="text-3xl font-extrabold text-primary">
                    {formatPrice(product.price)}
                  </span>
                  {product.oldPrice && (
                    <span className="pb-1 text-base text-muted-foreground line-through">
                      {formatPrice(product.oldPrice)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="mb-1 rounded bg-red-100 px-1.5 py-0.5 text-xs font-bold text-red-600">
                      -{discount}%
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">TVA incluse</p>
              </div>

              <div className="mt-4 border-t pt-4">
                <h2 className="mb-2 text-sm font-bold text-foreground">Description</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Découvrez <span className="font-medium text-foreground">{product.name}</span> —
                  un produit de la catégorie {category.name}, sélectionné pour sa qualité et son
                  rapport qualité-prix. {category.tagline} Livraison rapide dans toute la Tunisie
                  et paiement à la livraison disponible.
                </p>
              </div>

              {/* Variants */}
              <div className="mt-4 border-t pt-4">
                <h3 className="mb-2 text-sm font-bold text-foreground">
                  Couleur : <span className="font-normal text-muted-foreground">{color}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {colorVariants.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                        color === c
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-input text-foreground hover:border-primary/40"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <h3 className="mb-2 text-sm font-bold text-foreground">
                  Taille : <span className="font-normal text-muted-foreground">{size}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sizeVariants.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`h-10 min-w-[2.5rem] rounded-lg border px-3 text-sm font-semibold transition ${
                        size === s
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input text-foreground hover:border-primary/40"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Buy box */}
          <aside className="lg:col-span-3">
            <div className="sticky top-4 space-y-4">
              <div className="rounded-xl bg-white p-4 ring-1 ring-black/5">
                <div className="text-2xl font-extrabold text-primary">
                  {formatPrice(product.price)}
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      stock > 10 ? "bg-green-500" : "bg-amber-500"
                    }`}
                  />
                  <span className="font-semibold text-foreground">
                    {stock > 10 ? "En stock" : "Bientôt épuisé"}
                  </span>
                  <span className="text-muted-foreground">({stock} disponibles)</span>
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Quantité
                  </label>
                  <div className="inline-flex items-center rounded-lg border border-input bg-white">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="flex h-9 w-9 items-center justify-center text-foreground hover:bg-accent disabled:opacity-40"
                      disabled={qty <= 1}
                      aria-label="Diminuer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{qty}</span>
                    <button
                      onClick={() => setQty((q) => Math.min(stock, q + 1))}
                      className="flex h-9 w-9 items-center justify-center text-foreground hover:bg-accent disabled:opacity-40"
                      disabled={qty >= stock}
                      aria-label="Augmenter"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t pt-3">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="text-xl font-extrabold text-foreground">
                    {formatPrice(total)}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <button
                    onClick={handleAdd}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Ajouter au panier
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-black/85"
                  >
                    <Zap className="h-4 w-4" />
                    Acheter maintenant
                  </button>
                  <div className="flex gap-2">
                    <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-input bg-white px-2 py-2 text-xs font-semibold text-foreground hover:bg-accent">
                      <Heart className="h-3.5 w-3.5" /> Favoris
                    </button>
                    <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-input bg-white px-2 py-2 text-xs font-semibold text-foreground hover:bg-accent">
                      <Share2 className="h-3.5 w-3.5" /> Partager
                    </button>
                  </div>
                </div>

                <ul className="mt-4 space-y-2 border-t pt-3 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Truck className="h-3.5 w-3.5 text-primary" />
                    Livraison dans toute la Tunisie
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    Paiement sécurisé
                  </li>
                  <li className="flex items-center gap-2">
                    <RotateCcw className="h-3.5 w-3.5 text-primary" />
                    Retour gratuit 14 jours
                  </li>
                </ul>
              </div>

              {/* Store card */}
              <Link
                to="/store/$slug"
                params={{ slug: sellerSlug(product.seller) }}

                className="group block rounded-xl bg-white p-4 ring-1 ring-black/5 transition hover:ring-primary/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Store className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Vendu par</p>
                    <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                      {product.seller}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t pt-3 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Note</p>
                    <p className="text-sm font-bold text-foreground">4.8</p>
                  </div>
                  <div className="border-l border-r">
                    <p className="text-xs text-muted-foreground">Produits</p>
                    <p className="text-sm font-bold text-foreground">120+</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Suivi</p>
                    <p className="text-sm font-bold text-primary">Visiter</p>
                  </div>
                </div>
              </Link>
            </div>
          </aside>
        </div>

        {/* Similar products */}
        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-xl font-extrabold text-foreground">Produits similaires</h2>
            <Link
              to="/category/$slug"
              params={{ slug: category.slug }}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Voir tout →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {similar.map((p: Product, i: number) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
