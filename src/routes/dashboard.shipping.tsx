import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Truck,
  Plus,
  KeyRound,
  User,
  Lock,
  Check,
  X,
  Trash2,
  ShieldCheck,
  Clock,
  Package,
  ExternalLink,
  Power,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import {
  carrierProviders,
  connectShippingCarrier,
  disconnectShippingCarrier,
  updateShippingCarrier,
  useShippingCarriers,
  useStoreOrders,
  type ShippingCarrier,
} from "@/lib/store-session";

export const Route = createFileRoute("/dashboard/shipping")({
  head: () => ({
    meta: [
      {
            "title": "Livraison — T-Shop Vendeur"
      },
      {
            "name": "description",
            "content": "Gérez les transporteurs et les expéditions de votre boutique T-Shop."
      },
      {
            "property": "og:title",
            "content": "Livraison — T-Shop Vendeur"
      },
      {
            "property": "og:description",
            "content": "Gérez les transporteurs et les expéditions de votre boutique T-Shop."
      },
      {
            "property": "og:type",
            "content": "website"
      },
      {
            "name": "twitter:card",
            "content": "summary_large_image"
      },
      {
            "name": "robots",
            "content": "noindex"
      }
],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  const { carriers } = useShippingCarriers();
  const { orders } = useStoreOrders();
  const [openProvider, setOpenProvider] = useState<string | null>(null);

  const connectedIds = new Set(carriers.map((c) => c.providerId));
  const available = carrierProviders.filter((p) => !connectedIds.has(p.id));
  const shipped = orders.filter((o) => o.carrierId);
  const toDispatch = orders.filter((o) => o.status === "confirmee" || o.status === "en-attente");

  return (
    <DashboardLayout
      title="Livraison"
      subtitle="Connectez vos transporteurs et expédiez vos commandes en un clic"
      actions={
        <Link
          to="/dashboard/orders"
          className="hidden items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 sm:inline-flex"
        >
          <Package className="h-3.5 w-3.5" />
          Expédier des commandes
        </Link>
      }
    >
      {/* Stats */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard icon={Truck} label="Transporteurs connectés" value={String(carriers.length)} />
        <StatCard icon={Package} label="Commandes expédiées" value={String(shipped.length)} />
        <StatCard icon={Clock} label="En attente d'expédition" value={String(toDispatch.length)} />
      </div>

      {/* Connected carriers */}
      <section className="mb-8">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-neutral-500">
          Mes transporteurs
        </h2>
        {carriers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Truck className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-secondary">Aucun transporteur connecté</p>
            <p className="mx-auto mt-1 max-w-sm text-xs text-neutral-500">
              Connectez une société de livraison ci-dessous pour transmettre vos commandes
              automatiquement.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {carriers.map((c) => (
              <ConnectedCard
                key={c.id}
                carrier={c}
                shippedCount={orders.filter((o) => o.carrierId === c.id).length}
              />
            ))}
          </div>
        )}
      </section>

      {/* Available providers */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-neutral-500">
          Sociétés de livraison disponibles
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {available.map((p) => (
            <div
              key={p.id}
              className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-black text-white"
                  style={{ backgroundColor: p.color }}
                >
                  {p.name[0]}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-secondary">{p.name}</p>
                  <p className="truncate text-[11px] text-neutral-500">{p.desc}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-medium text-neutral-600">
                  {p.fee} DT / colis
                </span>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-medium text-neutral-600">
                  {p.delay}
                </span>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-medium text-neutral-600">
                  {p.authType === "apikey" ? "Clé API" : "Identifiants"}
                </span>
              </div>
              <button
                onClick={() => setOpenProvider(p.id)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                Connecter
              </button>
            </div>
          ))}
          {available.length === 0 && (
            <p className="text-sm text-neutral-500">
              Tous les transporteurs disponibles sont déjà connectés 🎉
            </p>
          )}
        </div>
      </section>

      {openProvider && (
        <ConnectModal providerId={openProvider} onClose={() => setOpenProvider(null)} />
      )}
    </DashboardLayout>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Truck;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div>
        <p className="text-xl font-black text-secondary">{value}</p>
        <p className="text-[11px] text-neutral-500">{label}</p>
      </div>
    </div>
  );
}

function ConnectedCard({
  carrier,
  shippedCount,
}: {
  carrier: ShippingCarrier;
  shippedCount: number;
}) {
  const provider = carrierProviders.find((p) => p.id === carrier.providerId);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-black text-white"
          style={{ backgroundColor: provider?.color ?? "#005bfd" }}
        >
          {carrier.name[0]}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-bold text-secondary">{carrier.name}</p>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                carrier.active ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-600"
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              {carrier.active ? "Actif" : "En pause"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-neutral-500">
            {carrier.authType === "apikey"
              ? `Clé API : ${carrier.maskedSecret}`
              : `${carrier.username ?? "—"} · ${carrier.maskedSecret}`}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-medium text-neutral-600">
              {carrier.fee} DT / colis
            </span>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-medium text-neutral-600">
              {carrier.delay}
            </span>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
              {shippedCount} colis
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={() => updateShippingCarrier(carrier.id, { active: !carrier.active })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary"
        >
          <Power className="h-3.5 w-3.5" />
          {carrier.active ? "Mettre en pause" : "Réactiver"}
        </button>
        <Link
          to="/dashboard/orders"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Commandes
        </Link>
        <button
          onClick={() => setConfirmDelete(true)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Déconnecter
        </button>
      </div>

      {confirmDelete && (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3">
          <p className="text-xs text-red-800">
            Déconnecter <strong>{carrier.name}</strong> ? Les commandes déjà expédiées gardent leur
            suivi.
          </p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => disconnectShippingCarrier(carrier.id)}
              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <Check className="h-3.5 w-3.5" /> Confirmer
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-secondary"
            >
              <X className="h-3.5 w-3.5" /> Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ConnectModal({ providerId, onClose }: { providerId: string; onClose: () => void }) {
  const provider = carrierProviders.find((p) => p.id === providerId)!;
  const [username, setUsername] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const isApiKey = provider.authType === "apikey";
  const valid = secret.trim().length >= 4 && (isApiKey || username.trim().length >= 3);

  const submit = () => {
    if (!valid) return;
    setLoading(true);
    // Mock: aucune intégration réelle pour le moment
    setTimeout(() => {
      connectShippingCarrier({ providerId, username, secret });
      setLoading(false);
      setDone(true);
      setTimeout(onClose, 1100);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        {done ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Check className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-secondary">{provider.name} connecté</p>
            <p className="mt-1 text-xs text-neutral-500">
              Vous pouvez maintenant y transmettre vos commandes.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-black text-white"
                style={{ backgroundColor: provider.color }}
              >
                {provider.name[0]}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-secondary">Connecter {provider.name}</h3>
                <p className="text-xs text-neutral-500">
                  {isApiKey
                    ? "Renseignez la clé API fournie par le transporteur."
                    : "Renseignez les identifiants de votre compte transporteur."}
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-secondary"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {!isApiKey && (
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-secondary">
                    Nom d'utilisateur
                  </span>
                  <span className="flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-2 focus-within:border-primary">
                    <User className="h-4 w-4 text-neutral-400" />
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ex : maboutique@tunyshop"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                    />
                  </span>
                </label>
              )}
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-secondary">
                  {isApiKey ? "Clé API" : "Mot de passe"}
                </span>
                <span className="flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-2 focus-within:border-primary">
                  {isApiKey ? (
                    <KeyRound className="h-4 w-4 text-neutral-400" />
                  ) : (
                    <Lock className="h-4 w-4 text-neutral-400" />
                  )}
                  <input
                    type={isApiKey ? "text" : "password"}
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    placeholder={isApiKey ? "sk_live_..." : "••••••••"}
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                  />
                </span>
              </label>

              <p className="flex items-start gap-2 rounded-lg bg-neutral-50 p-3 text-[11px] text-neutral-500">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                Vos identifiants sont chiffrés et utilisés uniquement pour créer vos bordereaux
                d'expédition.
              </p>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-neutral-50"
              >
                Annuler
              </button>
              <button
                onClick={submit}
                disabled={!valid || loading}
                className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Connexion…" : "Connecter"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
