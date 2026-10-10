import { Store, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function SellerCTA() {
  return (
    <section id="vendeurs" className="my-5 border-y border-border bg-primary/5">
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-4 py-7 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <div className="hidden h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary sm:grid"><Store className="h-6 w-6" /></div>
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-foreground">Votre boutique a sa place sur T-Shop</h2>
          <p className="mt-1 text-sm text-muted-foreground">Présentez vos produits et développez votre activité en Tunisie.</p>
        </div>
        <Button asChild className="justify-self-start sm:justify-self-end"><Link to="/sell">Créer ma boutique <ArrowRight /></Link></Button>
      </div>
    </section>
  );
}
