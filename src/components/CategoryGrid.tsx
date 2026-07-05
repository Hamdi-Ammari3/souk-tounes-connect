import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { categories, type Category } from "@/lib/categories";

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-foreground md:text-3xl">
            Explorez toutes nos catégories
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Des milliers de produits proposés par les meilleurs vendeurs de Tunisie.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((c) => (
          <CategoryCard key={c.slug} category={c} />
        ))}
      </div>
    </section>
  );
}

function CategoryCard({ category }: { category: Category }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-lg">
      <h3 className="text-base font-bold leading-snug text-foreground">
        {category.title}
      </h3>

      <div className="mt-3 grid flex-1 grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-xl">
        {[
          { x: "0% 0%" },
          { x: "100% 0%" },
          { x: "0% 100%" },
          { x: "100% 100%" },
        ].map((tile, i) => (
          <div key={i} className="relative overflow-hidden bg-muted aspect-square">
            <img
              src={category.image}
              alt={category.name}
              loading="lazy"
              className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover transition-transform duration-500 group-hover:scale-105"
              style={{ objectPosition: tile.x }}
            />
          </div>
        ))}
      </div>

      <Link
        to="/category/$slug"
        params={{ slug: category.slug }}
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
      >
        {category.cta}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
