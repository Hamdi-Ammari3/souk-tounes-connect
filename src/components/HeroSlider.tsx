import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";

type Slide = {
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  align?: "left" | "right";
};

const slides: Slide[] = [
  {
    image: hero1,
    eyebrow: "Nouveautés en Tunisie",
    title: "Tout ce dont vous rêvez, livré chez vous",
    description:
      "Des milliers de produits sélectionnés par nos vendeurs partout en Tunisie. Mode, tech, maison — le meilleur au meilleur prix.",
    cta: "Découvrir maintenant",
    align: "left",
  },
  {
    image: hero2,
    eyebrow: "Espace Vendeurs",
    title: "Lancez votre boutique en ligne en quelques minutes",
    description:
      "Rejoignez la marketplace n°1 en Tunisie et touchez des milliers d'acheteurs dès aujourd'hui.",
    cta: "Devenir vendeur",
    align: "right",
  },
  {
    image: hero3,
    eyebrow: "Soldes T-Shop",
    title: "Jusqu'à -55% sur vos marques préférées",
    description:
      "Beauté, électronique, sport... profitez d'offres exclusives à durée limitée sur toute la plateforme.",
    cta: "Voir les offres",
    align: "left",
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);

  const go = (n: number) => setIndex((n + slides.length) % slides.length);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6">
      <div className="relative overflow-hidden rounded-2xl bg-secondary">
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              className="relative flex min-w-full items-center"
              style={{ aspectRatio: "16 / 6" }}
            >
              <img
                src={s.image}
                alt=""
                width={1600}
                height={640}
                loading={i === 0 ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-r ${
                  s.align === "right"
                    ? "from-transparent via-black/30 to-black/80"
                    : "from-black/80 via-black/40 to-transparent"
                }`}
              />
              <div
                className={`relative z-10 flex w-full ${
                  s.align === "right" ? "justify-end" : "justify-start"
                } px-6 md:px-16`}
              >
                <div className="max-w-md text-white md:max-w-lg">
                  <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground">
                    {s.eyebrow}
                  </span>
                  <h2 className="mt-4 text-2xl font-extrabold leading-tight md:text-4xl lg:text-5xl">
                    {s.title}
                  </h2>
                  <p className="mt-3 hidden text-sm text-white/85 md:block md:text-base">
                    {s.description}
                  </p>
                  <button className="mt-5 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105">
                    {s.cta}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <button
          aria-label="Précédent"
          onClick={() => go(index - 1)}
          className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black shadow hover:bg-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          aria-label="Suivant"
          onClick={() => go(index + 1)}
          className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black shadow hover:bg-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              aria-label={`Diapositive ${i + 1}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-8 bg-primary" : "w-2 bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
