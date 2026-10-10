import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { HeroSlider } from "@/components/HeroSlider";
import { SellerCTA } from "@/components/SellerCTA";
import { CategoryGrid } from "@/components/CategoryGrid";
import { Footer } from "@/components/Footer";
import { HomeProductSection } from "@/components/HomeProductSection";
import { categories, getProducts } from "@/lib/categories";

const popular = ["mode", "electronique", "maison-cuisine", "beaute", "gaming", "telephones"].flatMap((slug) => getProducts(slug).slice(0, 1));
const offers = ["electronique", "mode", "maison-cuisine", "beaute", "sport-fitness", "bijoux-montres"].flatMap((slug) => getProducts(slug).filter((product) => product.oldPrice && product.oldPrice > product.price).slice(0, 1));
const essentials = ["maison-cuisine", "bebe-enfants", "sport-fitness"].flatMap((slug) => getProducts(slug).slice(1, 3));

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "T-Shop — Produits, bonnes affaires et boutiques en Tunisie" },
    { name: "description", content: "Découvrez une sélection de produits, les bonnes affaires et les boutiques tunisiennes sur T-Shop : mode, high-tech, beauté et maison." },
    { property: "og:title", content: "T-Shop — Votre shopping en Tunisie" },
    { property: "og:description", content: "Produits populaires, bonnes affaires et boutiques tunisiennes : faites votre shopping sur T-Shop." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-muted/40">
      <Header />
      <main>
        <HeroSlider />
        <nav aria-label="Catégories de produits" className="mx-auto max-w-7xl overflow-x-auto px-4 py-5">
          <div className="flex w-max gap-2">
            {categories.map((category) => (
              <Link key={category.slug} to="/category/$slug" params={{ slug: category.slug }} className="rounded-md border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary">{category.name}</Link>
            ))}
          </div>
        </nav>
        <HomeProductSection id="populaires" title="Les favoris du moment" subtitle="Mode, tech, maison : une sélection à découvrir." products={popular} category="electronique" />
        <div className="border-y border-border bg-background">
          <HomeProductSection id="offres" title="Les bonnes affaires" subtitle="Des prix réduits dans tous vos univers préférés." products={offers} category="mode" />
        </div>
        <SellerCTA />
        <CategoryGrid />
        <div className="border-t border-border bg-background">
          <HomeProductSection id="essentiels" title="Pour votre quotidien" subtitle="Maison, famille et sport : les essentiels à portée de main." products={essentials} category="maison-cuisine" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
