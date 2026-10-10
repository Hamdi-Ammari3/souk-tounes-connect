import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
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
    title: "T-Shop, votre shopping en Tunisie",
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
    <section className="mx-auto max-w-7xl px-4 pt-4">
      <div className="relative overflow-hidden rounded-lg bg-secondary">
        <div
          className="flex transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              className="relative flex h-[290px] min-w-full items-center md:h-[240px]"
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
                    ? "from-transparent via-secondary/30 to-secondary/90"
                    : "from-secondary/90 via-secondary/50 to-transparent"
                }`}
              />
              <div
                className={`relative z-10 flex w-full ${
                  s.align === "right" ? "justify-end" : "justify-start"
                } px-12 md:px-16`}
              >
                <div className="max-w-md text-secondary-foreground md:max-w-lg">
                  <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground">
                    {s.eyebrow}
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl">
                    {s.title}
                  </h2>
                  <p className="mt-2 hidden text-sm text-secondary-foreground/85 md:block">
                    {s.description}
                  </p>
                  <Button asChild className="mt-4">
                    {i === 1 ? <Link to="/sell" tabIndex={i === index ? 0 : -1}>{s.cta}</Link> : <a href={i === 2 ? "#offres" : "#populaires"} tabIndex={i === index ? 0 : -1}>{s.cta}</a>}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <Button
          size="icon" variant="secondary"
          aria-label="Précédent"
          onClick={() => go(index - 1)}
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-card/90 text-card-foreground hover:bg-card"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button
          size="icon" variant="secondary"
          aria-label="Suivant"
          onClick={() => go(index + 1)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-card/90 text-card-foreground hover:bg-card"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <Button
              variant="ghost"
              key={i}
              aria-label={`Diapositive ${i + 1}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full p-0 transition-all ${
                i === index ? "w-8 bg-primary" : "w-2 bg-secondary-foreground/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
