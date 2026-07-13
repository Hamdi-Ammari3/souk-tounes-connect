import { Link } from "@tanstack/react-router";
import { Search, Bell, ShoppingCart, User, Menu, Store as StoreIcon } from "lucide-react";
import { useCartCount } from "@/lib/cart";
import { useStoreSession } from "@/lib/store-session";


export function Header({ isLoggedIn }: { isLoggedIn?: boolean } = {}) {
  const { count, hydrated } = useCartCount();
  const { session } = useStoreSession();
  const hasStore = !!session;
  const loggedIn = isLoggedIn ?? hasStore;

  return (
    <header className="sticky top-0 z-50 w-full bg-secondary text-secondary-foreground shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-5">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-black text-xl">
            T
          </span>
          <span className="hidden text-lg font-bold tracking-tight text-white sm:inline">
            -Shop
          </span>
        </Link>

        {/* Search */}
        <div className="flex flex-1 items-center overflow-hidden rounded-full bg-white text-black">
          <input
            type="search"
            placeholder="Rechercher un produit, une marque, une catégorie..."
            className="flex-1 bg-transparent px-4 py-2 text-sm outline-none placeholder:text-neutral-500"
          />
          <button
            aria-label="Rechercher"
            className="flex h-10 w-12 items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 md:gap-2">
          {loggedIn && session ? (
            <Link
              to="/dashboard"
              aria-label="Tableau de bord de ma boutique"
              title={session.name}
              className="flex items-center gap-2 rounded-full bg-primary px-2 py-1.5 pr-3 text-primary-foreground transition-colors hover:bg-primary/90 md:pr-4"
            >
              <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white/20">
                {session.logo ? (
                  <img src={session.logo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <StoreIcon className="h-4 w-4" />
                )}
              </span>
              <span className="hidden text-xs font-semibold md:inline max-w-[120px] truncate">
                {session.name}
              </span>
            </Link>
          ) : (
            <Link to="/auth" className="hidden md:inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
              <User className="h-4 w-4" />
              Connexion
            </Link>
          )}

          <button
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-secondary" />
          </button>

          <Link
            to="/cart"
            aria-label="Panier"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <ShoppingCart className="h-5 w-5" />
            {hydrated && count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>

          {!loggedIn && (
            <Link
              to="/auth"
              aria-label="Connexion"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
            >
              <User className="h-5 w-5" />
            </Link>
          )}

        </div>
      </div>

      {/* Sub-nav */}
      <div className="border-t border-white/10 bg-secondary">
        <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2 text-sm text-white/90 scrollbar-none">
          <button className="flex items-center gap-1 font-medium hover:text-primary">
            <Menu className="h-4 w-4" /> Toutes les catégories
          </button>
          <a className="whitespace-nowrap hover:text-primary" href="#">Offres du jour</a>
          <a className="whitespace-nowrap hover:text-primary" href="#">Nouveautés</a>
          <a className="whitespace-nowrap hover:text-primary" href="#">Vendeurs Tunisie</a>
          <a className="whitespace-nowrap hover:text-primary" href="#">Livraison rapide</a>
          <a className="whitespace-nowrap hover:text-primary" href="#">Service client</a>
        </div>
      </div>
    </header>
  );
}
