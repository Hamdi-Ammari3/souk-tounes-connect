import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Search,
  ShoppingCart,
  Phone,
  MessageCircle,
  Globe,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Star,
  X,
  Plus,
  Minus,
  Trash2,
  Copy,
  Check,
  Eye,
  Package,
  MapPin,
} from "lucide-react";
import { categories } from "@/lib/categories";
import type { StoreProduct, StoreSession } from "@/lib/store-session";
import {
  addToShopCart,
  removeFromShopCart,
  resolveShopfront,
  setShopCartQty,
  SHOP_SHIPPING_FEE,
  useShopCart,
} from "@/lib/shop-cart";
import { ShopCheckout } from "@/components/shop/ShopCheckout";

export const Route = createFileRoute("/shop/$slug")({
  head: ({ params }) => {
    const title = `${params.slug}.tunyshop.com — Boutique en ligne`;
    const description = `Découvrez les produits de la boutique ${params.slug} et commandez en ligne avec livraison partout en Tunisie.`;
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
  component: ShopfrontPage,
});

const tiles = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];

function formatPrice(v: number) {
  return `${v.toFixed(v % 1 === 0 ? 0 : 3)} DT`;
}

function categoryImage(name: string): string | undefined {
  return categories.find((c) => c.name === name || c.name.startsWith(name))?.image;
}

function ShopfrontPage() {
  const { slug } = Route.useParams();
  const [data, setData] = useState<{ store: StoreSession; products: StoreProduct[]; isOwner: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [selected, setSelected] = useState<StoreProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { items, subtotal, count } = useShopCart();

  useEffect(() => {
    setData(resolveShopfront(slug));
  }, [slug]);

  const products = useMemo(
    () => (data?.products ?? []).filter((p) => p.status !== "brouillon"),
    [data],
  );
  const cats = useMemo(() => Array.from(new Set(products.map((p) => p.category))), [products]);
  const filtered = products.filter(
    (p) =>
      (cat === "all" || p.category === cat) && p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Chargement de la boutique…
      </div>
    );
  }

  const { store, isOwner } = data;
  const domain = `${store.slug}.tunyshop.com`;
  const initial = (store.name[0] || "T").toUpperCase();

  const copyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`https://${domain}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Owner preview bar */}
      {isOwner && (
        <div className="bg-secondary text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Eye className="h-3.5 w-3.5 text-primary" /> Aperçu de votre boutique
            </span>
            <span className="text-white/70">Partagez ce lien avec vos clients :</span>
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono">{domain}</span>
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copié" : "Copier le lien"}
            </button>
            <Link to="/dashboard" className="ml-auto font-semibold text-primary hover:underline">
              Retour au tableau de bord
            </Link>
          </div>
        </div>
      )}

      {/* Storefront header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary text-lg font-black text-primary-foreground">
              {store.logo ? <img src={store.logo} alt="" className="h-full w-full object-cover" /> : initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold leading-tight text-foreground">{store.name}</p>
              <p className="hidden items-center gap-1 truncate text-[11px] text-muted-foreground sm:flex">
                <Globe className="h-3 w-3" /> {domain}
              </p>
            </div>
          </div>

          <div className="ml-auto hidden flex-1 items-center overflow-hidden rounded-full bg-muted md:flex">
            <Search className="ml-3 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit…"
              className="w-full bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          <a
            href={`tel:${store.phone.replace(/\s/g, "")}`}
            className="hidden items-center gap-1.5 rounded-full border border-input px-3 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary sm:inline-flex"
          >
            <Phone className="h-3.5 w-3.5" /> Appeler
          </a>
          {store.hasWhatsapp && (
            <a
              href={`https://wa.me/216${store.phone.replace(/\D/g, "").slice(-8)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs font-semibold text-white hover:bg-[#25D366]/90"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          )}
          <button
            onClick={() => setCartOpen(true)}
            aria-label="Panier"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <ShoppingCart className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </div>

        {/* mobile search */}
        <div className="mx-auto flex max-w-6xl px-4 pb-3 md:hidden">
          <div className="flex w-full items-center overflow-hidden rounded-full bg-muted">
            <Search className="ml-3 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit…"
              className="w-full bg-transparent px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-secondary text-white">
        <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 md:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            <Star className="h-3.5 w-3.5 fill-primary" /> Boutique officielle · Tunisie
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight md:text-4xl">
            Bienvenue chez {store.name}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/80 md:text-base">{store.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#produits"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              Voir les produits
            </a>
            <a
              href={`tel:${store.phone.replace(/\s/g, "")}`}
              className="rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Commander par téléphone
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5 text-primary" /> {products.length} produits en ligne
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-primary" /> Livraison partout en Tunisie
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-primary" /> {store.phone}
            </span>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <div className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-4 md:grid-cols-4">
          <Trust icon={<Truck className="h-4 w-4" />} title="Livraison 24–72 h" desc="Toute la Tunisie" />
          <Trust icon={<ShieldCheck className="h-4 w-4" />} title="Paiement à la livraison" desc="Payez à la réception" />
          <Trust icon={<RotateCcw className="h-4 w-4" />} title="Retour 7 jours" desc="Échange facile" />
          <Trust icon={<Headphones className="h-4 w-4" />} title="Support direct" desc="Appel & WhatsApp" />
        </div>
      </div>

      {/* Products */}
      <main id="produits" className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-foreground">Nos produits</h2>
            <p className="text-sm text-muted-foreground">
              {filtered.length} produit{filtered.length > 1 ? "s" : ""} disponible{filtered.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip active={cat === "all"} onClick={() => setCat("all")}>Tout</Chip>
            {cats.map((c) => (
              <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl bg-background p-12 text-center ring-1 ring-black/5">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold text-foreground">Aucun produit trouvé</p>
            <p className="text-sm text-muted-foreground">Essayez une autre recherche.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p, i) => (
              <ShopProductCard key={p.id} product={p} index={i} onOpen={() => setSelected(p)} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-secondary text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-primary text-lg font-black text-primary-foreground">
                {store.logo ? <img src={store.logo} alt="" className="h-full w-full object-cover" /> : initial}
              </div>
              <div>
                <p className="text-sm font-bold">{store.name}</p>
                <p className="text-[11px] text-white/60">{domain}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/70">{store.description}</p>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-bold">Contact</p>
            <p className="text-white/70">Téléphone : {store.phone}</p>
            {store.hasWhatsapp && <p className="text-white/70">WhatsApp disponible</p>}
            <p className="text-white/70">Tunisie</p>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-bold">Informations</p>
            <p className="text-white/70">Livraison 24–72 h</p>
            <p className="text-white/70">Paiement à la livraison</p>
            <p className="text-white/70">Retour sous 7 jours</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-white/50">
          Boutique propulsée par{" "}
          <Link to="/" className="font-semibold text-primary hover:underline">T-Shop</Link>
        </div>
      </footer>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} onAdded={() => setCartOpen(true)} />}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-black/50" onClick={() => setCartOpen(false)}>
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-base font-bold text-foreground">Mon panier ({count})</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Fermer" className="rounded-lg p-2 hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                <ShoppingCart className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm font-semibold text-foreground">Votre panier est vide</p>
                <p className="text-sm text-muted-foreground">Ajoutez des produits pour commander.</p>
              </div>
            ) : (
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {items.map((i, idx) => (
                  <div key={i.key} className="flex gap-3 rounded-xl bg-muted/40 p-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img
                        src={categoryImage(products.find((p) => p.id === i.productId)?.category ?? "") ?? ""}
                        alt=""
                        className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover"
                        style={{ objectPosition: tiles[idx % 4] }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{i.name}</p>
                      {i.option && <p className="truncate text-[11px] text-muted-foreground">{i.option}</p>}
                      <p className="text-sm font-bold text-primary">{formatPrice(i.unitPrice)}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex items-center rounded-lg border border-input">
                          <button
                            onClick={() => setShopCartQty(i.key, i.qty - 1)}
                            aria-label="Diminuer"
                            className="px-2 py-1 hover:text-primary"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                          <button
                            onClick={() => setShopCartQty(i.key, i.qty + 1)}
                            aria-label="Augmenter"
                            className="px-2 py-1 hover:text-primary"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromShopCart(i.key)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" /> Retirer
                        </button>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-foreground">{formatPrice(i.unitPrice * i.qty)}</p>
                  </div>
                ))}
              </div>
            )}

            {items.length > 0 && (
              <div className="space-y-2 border-t p-5">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Sous-total</span>
                  <span className="font-semibold text-foreground">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Livraison</span>
                  <span className="font-semibold text-foreground">{formatPrice(SHOP_SHIPPING_FEE)}</span>
                </div>
                <div className="flex items-center justify-between border-t pt-2">
                  <span className="text-sm font-bold text-foreground">Total</span>
                  <span className="text-lg font-extrabold text-primary">
                    {formatPrice(subtotal + SHOP_SHIPPING_FEE)}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
                >
                  Passer la commande
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      <ShopCheckout
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={items}
        subtotal={subtotal}
        storeName={store.name}
      />
    </div>
  );
}

function Trust({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">{icon}</div>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        active ? "bg-primary text-primary-foreground" : "bg-background text-foreground ring-1 ring-black/5 hover:text-primary"
      }`}
    >
      {children}
    </button>
  );
}

function ShopProductCard({
  product,
  index,
  onOpen,
}: {
  product: StoreProduct;
  index: number;
  onOpen: () => void;
}) {
  const img = categoryImage(product.category);
  const out = product.stock === 0 || product.status === "rupture";
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-background ring-1 ring-black/5 transition hover:shadow-lg hover:ring-primary/20">
      <button onClick={onOpen} className="relative block aspect-square overflow-hidden bg-muted">
        {img && (
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover transition-transform duration-500 group-hover:scale-105"
            style={{ objectPosition: tiles[index % 4] }}
          />
        )}
        {out && (
          <span className="absolute left-2 top-2 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-white">
            Rupture
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col p-3">
        <button onClick={onOpen} className="line-clamp-2 min-h-[2.5rem] text-left text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
          {product.name}
        </button>
        <p className="mt-1 text-[11px] text-muted-foreground">{product.category}</p>
        <div className="mt-2 flex items-end justify-between gap-2">
          <div>
            <div className="text-base font-extrabold text-foreground">{formatPrice(product.price)}</div>
            <div className="text-[11px] text-muted-foreground">
              {out ? "Indisponible" : `${product.stock} en stock`}
            </div>
          </div>
          <button
            disabled={out}
            aria-label="Ajouter au panier"
            onClick={() =>
              addToShopCart({
                productId: product.id,
                name: product.name,
                unitPrice: product.price,
                qty: 1,
                maxQty: product.stock,
              })
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:scale-105 hover:bg-primary/90 disabled:opacity-40 disabled:hover:scale-100"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductModal({
  product,
  onClose,
  onAdded,
}: {
  product: StoreProduct;
  onClose: () => void;
  onAdded: () => void;
}) {
  const variants = product.variants ?? [];
  const lots = product.lots ?? [];
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [lotId, setLotId] = useState("");
  const [qty, setQty] = useState(1);
  const img = categoryImage(product.category);

  const variant = variants.find((v) => v.id === variantId);
  const lot = lots.find((l) => l.id === lotId);
  const unitPrice = lot ? lot.price : variant ? variant.price : product.price;
  const stock = lot ? lot.stock : variant ? variant.stock : product.stock;
  const option = [variant?.label, lot?.label].filter(Boolean).join(" · ") || undefined;

  const add = () => {
    addToShopCart({ productId: product.id, name: product.name, option, unitPrice, qty, maxQty: stock });
    onClose();
    onAdded();
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-background shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b px-5 py-3">
          <p className="text-sm font-bold text-foreground">Détails du produit</p>
          <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-2 hover:bg-accent">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
            {img && (
              <img
                src={img}
                alt={product.name}
                className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover"
                style={{ objectPosition: tiles[0] }}
              />
            )}
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">{product.category}</p>
            <h3 className="mt-1 text-xl font-extrabold text-foreground">{product.name}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Produit vendu et expédié par la boutique. Qualité vérifiée, livraison 24–72 h partout en Tunisie et
              paiement à la livraison disponible.
            </p>

            {variants.length > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-semibold text-foreground">Variante</p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      disabled={v.stock === 0}
                      onClick={() => setVariantId(v.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                        variantId === v.id ? "border-primary bg-primary/5 text-primary" : "border-input text-foreground hover:border-primary/40"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {lots.length > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-semibold text-foreground">Lots (prix dégressif)</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setLotId("")}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      lotId === "" ? "border-primary bg-primary/5 text-primary" : "border-input text-foreground hover:border-primary/40"
                    }`}
                  >
                    À l'unité
                  </button>
                  {lots.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setLotId(l.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        lotId === l.id ? "border-primary bg-primary/5 text-primary" : "border-input text-foreground hover:border-primary/40"
                      }`}
                    >
                      {l.label} · {formatPrice(l.price)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 rounded-xl bg-muted/50 p-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-extrabold text-foreground">{formatPrice(unitPrice)}</p>
                  <p className="text-xs text-muted-foreground">
                    {stock > 0 ? `${stock} disponible${stock > 1 ? "s" : ""}` : "Indisponible"}
                  </p>
                </div>
                <div className="flex items-center rounded-lg border border-input bg-background">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer" className="px-3 py-2 hover:text-primary">
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))}
                    aria-label="Augmenter"
                    className="px-3 py-2 hover:text-primary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="text-lg font-extrabold text-primary">{formatPrice(unitPrice * qty)}</span>
              </div>
            </div>

            <button
              disabled={stock === 0}
              onClick={add}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
            >
              <ShoppingCart className="h-4 w-4" /> Ajouter au panier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
