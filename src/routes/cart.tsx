import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Tag,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  useCartLines,
  updateQty,
  removeFromCart,
  useAvailableStock,
  type CartLine,
} from "@/lib/cart";
import { sellerSlug } from "@/lib/categories";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      {
            "title": "Mon panier — T-Shop"
      },
      {
            "name": "description",
            "content": "Consultez les produits et le total de votre panier T-Shop."
      },
      {
            "property": "og:title",
            "content": "Mon panier — T-Shop"
      },
      {
            "property": "og:description",
            "content": "Consultez les produits et le total de votre panier T-Shop."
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
  component: CartPage,
});

const tiles = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];

function formatPrice(v: number) {
  return `${v.toFixed(v % 1 === 0 ? 0 : 3)} DT`;
}

function CartPage() {
  const { lines, hydrated } = useCartLines();

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const shipping = lines.length === 0 ? 0 : subtotal >= 200 ? 0 : 7;
  const savings = lines.reduce(
    (s, l) =>
      s + (l.product.oldPrice ? (l.product.oldPrice - l.product.price) * l.qty : 0),
    0,
  );
  const total = subtotal + shipping;
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);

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
          <span className="font-medium text-foreground">Mon panier</span>
        </nav>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h1 className="text-2xl font-extrabold text-foreground md:text-3xl">
            Mon panier
            {hydrated && (
              <span className="ml-2 text-base font-semibold text-muted-foreground">
                ({itemCount} article{itemCount > 1 ? "s" : ""})
              </span>
            )}
          </h1>
        </div>

        {!hydrated ? (
          <div className="rounded-xl bg-white p-10 text-center ring-1 ring-black/5">
            <p className="text-sm text-muted-foreground">Chargement du panier…</p>
          </div>
        ) : lines.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Lines */}
            <section className="space-y-3 lg:col-span-8">
              <div className="rounded-xl bg-white ring-1 ring-black/5">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <p className="text-sm font-semibold text-foreground">
                    {lines.length} produit{lines.length > 1 ? "s" : ""} dans le panier
                  </p>
                  <Link
                    to="/"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Continuer mes achats →
                  </Link>
                </div>
                <ul className="divide-y">
                  {lines.map((line, i) => (
                    <CartRow key={line.id} line={line} index={i} />
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 text-xs text-muted-foreground ring-1 ring-black/5">
                <span className="inline-flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  Livraison offerte dès 200 DT d'achat
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Paiement sécurisé
                </span>
                <span className="inline-flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-primary" />
                  Retour gratuit sous 14 jours
                </span>
              </div>
            </section>

            {/* Summary */}
            <aside className="lg:col-span-4">
              <div className="sticky top-4 space-y-4">
                <div className="rounded-xl bg-white p-5 ring-1 ring-black/5">
                  <h2 className="text-base font-bold text-foreground">Récapitulatif</h2>

                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">
                        Sous-total ({itemCount} article{itemCount > 1 ? "s" : ""})
                      </dt>
                      <dd className="font-semibold text-foreground">{formatPrice(subtotal)}</dd>
                    </div>
                    {savings > 0 && (
                      <div className="flex items-center justify-between">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Tag className="h-3.5 w-3.5 text-primary" />
                          Économies
                        </dt>
                        <dd className="font-semibold text-primary">-{formatPrice(savings)}</dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Frais de livraison</dt>
                      <dd className="font-semibold text-foreground">
                        {shipping === 0 ? (
                          <span className="text-primary">Gratuite</span>
                        ) : (
                          formatPrice(shipping)
                        )}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex items-baseline justify-between border-t pt-4">
                    <span className="text-sm font-semibold text-foreground">Total TTC</span>
                    <span className="text-2xl font-extrabold text-primary">
                      {formatPrice(total)}
                    </span>
                  </div>
                  <p className="mt-1 text-right text-xs text-muted-foreground">TVA incluse</p>

                  <Link
                    to="/checkout"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Passer la commande
                  </Link>
                  <Link
                    to="/checkout"
                    className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-black px-4 py-2.5 text-sm font-bold text-white transition hover:bg-black/85"
                  >
                    Paiement à la livraison
                  </Link>
                </div>

                <div className="rounded-xl bg-white p-4 ring-1 ring-black/5">
                  <label className="mb-2 block text-xs font-semibold text-foreground">
                    Code promo
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Entrez votre code"
                      className="flex-1 rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <button className="rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90">
                      Appliquer
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

function CartRow({ line, index }: { line: CartLine; index: number }) {
  const stock = useAvailableStock(line.product);
  const tile = tiles[index % 4];
  const lineTotal = line.product.price * line.qty;
  const discount =
    line.product.oldPrice && line.product.oldPrice > line.product.price
      ? Math.round(
          ((line.product.oldPrice - line.product.price) / line.product.oldPrice) * 100,
        )
      : 0;

  // Extract slug + numeric id from composite id
  const lastDash = line.product.id.lastIndexOf("-");
  const pSlug = line.product.id.slice(0, lastDash);
  const pid = line.product.id.slice(lastDash + 1);

  return (
    <li className="flex gap-4 p-4">
      <Link
        to="/product/$slug/$id"
        params={{ slug: pSlug, id: pid }}
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-black/5 sm:h-28 sm:w-28"
      >
        <img
          src={line.product.image}
          alt={line.product.name}
          className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover"
          style={{ objectPosition: tile }}
        />
        {discount > 0 && (
          <span className="absolute left-1 top-1 rounded bg-black px-1.5 py-0.5 text-[10px] font-bold text-white">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to="/product/$slug/$id"
              params={{ slug: pSlug, id: pid }}
              className="line-clamp-2 text-sm font-semibold leading-snug text-foreground hover:text-primary sm:text-base"
            >
              {line.product.name}
            </Link>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              Vendu par{" "}
              <Link
                to="/store/$slug"
                params={{ slug: sellerSlug(line.product.seller) }}
                className="font-medium text-foreground hover:text-primary hover:underline"
              >
                {line.product.seller}
              </Link>
              {" · "}
              <Link
                to="/category/$slug"
                params={{ slug: line.category.slug }}
                className="hover:text-primary hover:underline"
              >
                {line.category.name}
              </Link>
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  stock > 10 ? "bg-green-500" : "bg-amber-500"
                }`}
              />
              <span className="text-muted-foreground">
                {stock > 10 ? "En stock" : "Bientôt épuisé"} · {stock} disponibles
              </span>
            </div>
          </div>

          <button
            onClick={() => removeFromCart(line.id)}
            aria-label="Retirer du panier"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div className="inline-flex items-center rounded-lg border border-input bg-white">
            <button
              onClick={() => updateQty(line.id, line.qty - 1)}
              className="flex h-9 w-9 items-center justify-center text-foreground hover:bg-accent disabled:opacity-40"
              disabled={line.qty <= 1}
              aria-label="Diminuer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-bold">{line.qty}</span>
            <button
              onClick={() => updateQty(line.id, line.qty + 1)}
              className="flex h-9 w-9 items-center justify-center text-foreground hover:bg-accent disabled:opacity-40"
              disabled={line.qty >= stock}
              aria-label="Augmenter"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="text-right">
            <div className="text-xs text-muted-foreground">
              {formatPrice(line.product.price)} × {line.qty}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              {line.product.oldPrice && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(line.product.oldPrice * line.qty)}
                </span>
              )}
              <span className="text-lg font-extrabold text-primary">
                {formatPrice(lineTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

function EmptyCart() {
  return (
    <div className="rounded-xl bg-white p-10 text-center ring-1 ring-black/5">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
        <ShoppingCart className="h-8 w-8" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-foreground">Votre panier est vide</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Parcourez nos catégories et ajoutez vos produits préférés.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
      >
        Découvrir les produits
      </Link>
    </div>
  );
}
