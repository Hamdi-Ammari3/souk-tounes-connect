import { ArrowRight } from "lucide-react";
import catMode from "@/assets/cat-mode.jpg";
import catBeaute from "@/assets/cat-beaute.jpg";
import catBijoux from "@/assets/cat-bijoux.jpg";
import catPhones from "@/assets/cat-phones.jpg";
import catElectronique from "@/assets/cat-electronique.jpg";
import catGaming from "@/assets/cat-gaming.jpg";
import catMaison from "@/assets/cat-maison.jpg";
import catBebe from "@/assets/cat-bebe.jpg";
import catSport from "@/assets/cat-sport.jpg";
import catAuto from "@/assets/cat-auto.jpg";
import catLivres from "@/assets/cat-livres.jpg";
import catAnimaux from "@/assets/cat-animaux.jpg";

type Category = {
  name: string;
  title: string;
  cta: string;
  image: string;
};

const categories: Category[] = [
  {
    name: "Mode",
    title: "Craquez pour les tendances mode de la saison",
    cta: "Découvrir la Mode",
    image: catMode,
  },
  {
    name: "Beauté & Bien-être",
    title: "Prenez soin de vous avec nos indispensables beauté",
    cta: "Voir la Beauté",
    image: catBeaute,
  },
  {
    name: "Bijoux & Montres",
    title: "Des pièces qui font toute la différence",
    cta: "Explorer Bijoux & Montres",
    image: catBijoux,
  },
  {
    name: "Téléphones & Accessoires",
    title: "Les smartphones et accessoires les plus recherchés",
    cta: "Voir les Téléphones",
    image: catPhones,
  },
  {
    name: "Électronique",
    title: "La tech au meilleur prix, livrée en Tunisie",
    cta: "Explorer l'Électronique",
    image: catElectronique,
  },
  {
    name: "Jeux & Gaming",
    title: "Tout pour les gamers, du casual au hardcore",
    cta: "Découvrir le Gaming",
    image: catGaming,
  },
  {
    name: "Maison & Cuisine",
    title: "Aménagez la maison de vos rêves",
    cta: "Voir Maison & Cuisine",
    image: catMaison,
  },
  {
    name: "Bébé & Enfants",
    title: "Les essentiels pour vos petits bouts",
    cta: "Voir Bébé & Enfants",
    image: catBebe,
  },
  {
    name: "Sport & Fitness",
    title: "Passez au niveau supérieur, où que vous soyez",
    cta: "Découvrir Sport & Fitness",
    image: catSport,
  },
  {
    name: "Automobile",
    title: "Accessoires et entretien pour votre voiture",
    cta: "Explorer l'Automobile",
    image: catAuto,
  },
  {
    name: "Livres & Papeterie",
    title: "L'indispensable pour la rentrée et vos lectures",
    cta: "Voir Livres & Papeterie",
    image: catLivres,
  },
  {
    name: "Animalerie",
    title: "Chouchoutez vos compagnons à quatre pattes",
    cta: "Découvrir l'Animalerie",
    image: catAnimaux,
  },
];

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
          <CategoryCard key={c.name} category={c} />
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

      {/* 2x2 grid built from the single collage image using object-position tricks */}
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

      <a
        href="#"
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
      >
        {category.cta}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </a>
    </article>
  );
}
