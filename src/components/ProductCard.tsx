import { Star, ShoppingCart } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { addToCart } from "@/lib/cart";
import { sellerSlug, type Product } from "@/lib/categories";
import { Button } from "@/components/ui/button";


const tiles = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];

function formatPrice(v: number) {
  return `${v.toFixed(v % 1 === 0 ? 0 : 3)} DT`;
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${n}`;
}

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const imageIndex = Number(product.id.slice(product.id.lastIndexOf("-") + 1));
  const tileIndex = Number.isFinite(imageIndex) ? imageIndex % 4 : index % 4;
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  // product.id format: `${slug}-${index}` — slug may contain dashes
  const lastDash = product.id.lastIndexOf("-");
  const slug = product.id.slice(0, lastDash);
  const pid = product.id.slice(lastDash + 1);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg bg-card ring-1 ring-border transition-all hover:shadow-md hover:ring-primary/20">
      <Link
        to="/product/$slug/$id"
        params={{ slug, id: pid }}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute h-[200%] w-[200%] max-w-none object-cover transition-transform duration-500 motion-reduce:transition-none"
          style={{ left: tileIndex % 2 === 0 ? "0%" : "-100%", top: tileIndex < 2 ? "0%" : "-100%" }}
        />
        {product.badge && (
          <span className="absolute left-2 top-2 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-sm">
            {product.badge}
          </span>
        )}
        {discount > 0 && (
          <span className="absolute right-2 top-2 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-bold text-secondary-foreground shadow-sm">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <Link
          to="/product/$slug/$id"
          params={{ slug, id: pid }}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground group-hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
          <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
            {product.rating.toFixed(1)}
            <Star className="h-3 w-3 fill-primary text-primary" />
          </span>
          <span className="text-muted-foreground">({formatCount(product.reviews)})</span>
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          {formatCount(product.bought)}+ achetés
        </p>

        <div className="mt-2 flex items-end justify-between gap-2">
          <div>
            <div className="text-base font-extrabold text-foreground">
              {formatPrice(product.price)}
            </div>
            {product.oldPrice && (
              <div className="text-xs text-muted-foreground line-through">
                {formatPrice(product.oldPrice)}
              </div>
            )}
          </div>
          <Button
            size="icon"
            aria-label="Ajouter au panier"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(slug, product.id, 1);
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform hover:scale-105 hover:bg-primary/90"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>

        <p className="mt-2 truncate text-[11px] text-muted-foreground">
          Vendu par{" "}
          <Link
            to="/store/$slug"
            params={{ slug: sellerSlug(product.seller) }}
            onClick={(e) => e.stopPropagation()}
            className="font-medium text-foreground hover:text-primary hover:underline"
          >
            {product.seller}
          </Link>
        </p>

      </div>
    </article>
  );
}
