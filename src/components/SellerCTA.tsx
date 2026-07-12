import { Store, TrendingUp, Rocket, ShieldCheck, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function SellerCTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:py-14">
      <div className="relative overflow-hidden rounded-3xl bg-secondary p-8 text-white md:p-12">
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-1/3 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />

        <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <Store className="h-3.5 w-3.5" /> Espace vendeurs
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl lg:text-5xl">
              Vendez vos produits à toute la{" "}
              <span className="text-primary">Tunisie</span> avec T-Shop
            </h2>
            <p className="mt-4 max-w-xl text-white/80">
              Créez votre boutique en ligne en quelques minutes, listez vos
              produits et commencez à vendre dès aujourd'hui. Sans frais fixes,
              sans engagement — vous ne payez qu'une commission sur les ventes.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105"
              >
                Créer ma boutique
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                En savoir plus
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SellerStat
              icon={<TrendingUp className="h-5 w-5" />}
              title="+2 500"
              subtitle="vendeurs actifs"
            />
            <SellerStat
              icon={<Rocket className="h-5 w-5" />}
              title="24 h"
              subtitle="pour vendre"
            />
            <SellerStat
              icon={<ShieldCheck className="h-5 w-5" />}
              title="0 DT"
              subtitle="frais d'inscription"
            />
            <SellerStat
              icon={<Store className="h-5 w-5" />}
              title="+150 K"
              subtitle="acheteurs / mois"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function SellerStat({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
        {icon}
      </div>
      <div className="mt-3 text-2xl font-bold">{title}</div>
      <div className="text-xs text-white/70">{subtitle}</div>
    </div>
  );
}
