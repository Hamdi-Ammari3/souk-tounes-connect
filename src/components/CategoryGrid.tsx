import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { categories, type Category } from "@/lib/categories";

export function CategoryGrid() {
  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-32 px-4 pb-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-foreground md:text-3xl">
            À chaque envie, son univers
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explorez la mode, la tech, la maison et la beauté.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.filter((c) => ["mode", "electronique", "maison-cuisine", "beaute"].includes(c.slug)).map((c) => (
          <CategoryCard key={c.slug} category={c} />
        ))}
      </div>
    </section>
  );
}

function CategoryCard({ category }: { category: Category }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg bg-card p-4 ring-1 ring-border transition-shadow hover:shadow-md">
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
              className="absolute h-[200%] w-[200%] max-w-none object-cover"
              style={{ left: i % 2 === 0 ? "0%" : "-100%", top: i < 2 ? "0%" : "-100%" }}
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
