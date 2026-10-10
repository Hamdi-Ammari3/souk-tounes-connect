import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/categories";

export function HomeProductSection({ id, title, subtitle, products, category }: {
  id: string; title: string; subtitle: string; products: Product[]; category: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-32 px-4 py-7 md:py-9">
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-foreground md:text-2xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="link" className="px-0 sm:px-2">
            <Link to="/category/$slug" params={{ slug: category }}>Voir plus <ArrowRight /></Link>
          </Button>
          <Button variant="outline" size="icon" className="hidden md:inline-flex" onClick={() => scroll(-1)} aria-label={`Précédent : ${title}`} title="Précédent"><ChevronLeft /></Button>
          <Button variant="outline" size="icon" className="hidden md:inline-flex" onClick={() => scroll(1)} aria-label={`Suivant : ${title}`} title="Suivant"><ChevronRight /></Button>
        </div>
      </div>
      <div ref={rail} className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:thin] md:gap-4">
        {products.map((product, index) => (
          <div key={product.id} className="w-[170px] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]">
            <ProductCard product={product} index={index} />
          </div>
        ))}
      </div>
    </section>
  );
}