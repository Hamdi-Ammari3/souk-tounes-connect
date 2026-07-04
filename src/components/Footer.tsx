import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="bg-secondary text-white/80">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-1">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-black text-xl">
                T
              </span>
              <span className="text-lg font-bold text-white">-Shop</span>
            </Link>
            <p className="mt-3 text-sm text-white/70">
              La marketplace tunisienne qui connecte acheteurs et vendeurs partout dans le pays.
            </p>
          </div>
          <FooterCol title="Acheter" links={["Toutes les catégories", "Offres du jour", "Nouveautés", "Marques"]} />
          <FooterCol title="Vendre" links={["Créer une boutique", "Espace vendeurs", "Tarifs", "Ressources"]} />
          <FooterCol title="Aide" links={["Service client", "Livraison", "Retours", "Nous contacter"]} />
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/60">
          © {new Date().getFullYear()} T-Shop. Tous droits réservés — Tunis, Tunisie.
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map((l) => (
          <li key={l}>
            <a href="#" className="hover:text-primary">
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
