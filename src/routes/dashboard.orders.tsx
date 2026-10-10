import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Search,
  ShoppingBag,
  Phone,
  MapPin,
  Eye,
  Check,
  X,
  Truck,
  MessageCircle,
  Copy,
  PackageCheck,
  Printer,
  ChevronRight,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import {
  useStoreOrders,
  useShippingCarriers,
  setOrderStatus,
  dispatchOrderToCarrier,
  type StoreOrder,
} from "@/lib/store-session";

export const Route = createFileRoute("/dashboard/orders")({
  head: () => ({
    meta: [
      {
            "title": "Commandes — T-Shop Vendeur"
      },
      {
            "name": "description",
            "content": "Consultez et gérez les commandes de votre boutique T-Shop."
      },
      {
            "property": "og:title",
            "content": "Commandes — T-Shop Vendeur"
      },
      {
            "property": "og:description",
            "content": "Consultez et gérez les commandes de votre boutique T-Shop."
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
  component: OrdersPage,
});

const statusMeta: Record<StoreOrder["status"], { label: string; cls: string }> = {
  "en-attente": { label: "En attente", cls: "bg-amber-100 text-amber-800" },
  confirmee: { label: "Confirmée", cls: "bg-blue-100 text-blue-800" },
  expediee: { label: "Expédiée", cls: "bg-purple-100 text-purple-800" },
  livree: { label: "Livrée", cls: "bg-green-100 text-green-800" },
  annulee: { label: "Annulée", cls: "bg-neutral-200 text-neutral-600" },
};

function timeAgo(ts: number) {
  const diff = Math.max(0, Date.now() - ts);
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "à l'instant";
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  return `il y a ${d} j`;
}

function OrdersPage() {
  const { orders } = useStoreOrders();
  const { carriers } = useShippingCarriers();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StoreOrder["status"]>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [shipTarget, setShipTarget] = useState<string[] | null>(null);
  const [detail, setDetail] = useState<StoreOrder | null>(null);

  const activeCarriers = carriers.filter((c) => c.active);

  const filtered = orders
    .filter((o) => {
      const q = query.toLowerCase();
      const matchQ =
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q);
      const matchF = filter === "all" || o.status === filter;
      return matchQ && matchF;
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  const counts = {
    all: orders.length,
    "en-attente": orders.filter((o) => o.status === "en-attente").length,
    confirmee: orders.filter((o) => o.status === "confirmee").length,
    expediee: orders.filter((o) => o.status === "expediee").length,
    livree: orders.filter((o) => o.status === "livree").length,
    annulee: orders.filter((o) => o.status === "annulee").length,
  };

  const shippable = filtered.filter((o) => o.status === "en-attente" || o.status === "confirmee");
  const selectedShippable = selected.filter((id) => shippable.some((o) => o.id === id));
  const allSelected = shippable.length > 0 && selectedShippable.length === shippable.length;

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <DashboardLayout
      title="Commandes"
      subtitle={`${orders.length} commande${orders.length > 1 ? "s" : ""} reçue${orders.length > 1 ? "s" : ""}`}
      actions={
        <Link
          to="/dashboard/shipping"
          className="hidden items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary sm:inline-flex"
        >
          <Truck className="h-3.5 w-3.5" />
          Transporteurs ({activeCarriers.length})
        </Link>
      }
    >
      {/* No carrier banner */}
      {activeCarriers.length === 0 && (
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Truck className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-secondary">
              Connectez un transporteur pour expédier en un clic
            </p>
            <p className="text-xs text-neutral-600">
              Transmettez vos commandes directement à Aramex, First Delivery, Rapid-Poste et plus.
            </p>
          </div>
          <Link
            to="/dashboard/shipping"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            Configurer la livraison
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 sm:w-96">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            type="search"
            placeholder="Rechercher par ID, client ou produit…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-lg border border-neutral-200 bg-white p-1">
          {(["all", "en-attente", "confirmee", "expediee", "livree", "annulee"] as const).map((k) => {
            const label = k === "all" ? "Toutes" : statusMeta[k].label;
            return (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === k
                    ? "bg-primary text-primary-foreground"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {label} <span className="opacity-60">({counts[k]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bulk bar */}
      {shippable.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-2.5">
          <label className="flex items-center gap-2 text-xs font-semibold text-secondary">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={(e) => setSelected(e.target.checked ? shippable.map((o) => o.id) : [])}
              className="h-4 w-4 accent-[var(--color-primary,#005bfd)]"
            />
            Tout sélectionner ({shippable.length} à expédier)
          </label>
          {selectedShippable.length > 0 && (
            <>
              <span className="text-xs text-neutral-500">
                {selectedShippable.length} sélectionnée
                {selectedShippable.length > 1 ? "s" : ""}
              </span>
              <button
                onClick={() => setShipTarget(selectedShippable)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                <Truck className="h-3.5 w-3.5" />
                Expédier la sélection
              </button>
            </>
          )}
        </div>
      )}

      {/* List */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="divide-y divide-neutral-100">
          {filtered.map((o) => {
            const canShip = o.status === "en-attente" || o.status === "confirmee";
            return (
              <div key={o.id} className="p-4 md:p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
                  {canShip ? (
                    <input
                      type="checkbox"
                      checked={selected.includes(o.id)}
                      onChange={() => toggle(o.id)}
                      className="hidden h-4 w-4 shrink-0 accent-[var(--color-primary,#005bfd)] md:block"
                      aria-label={`Sélectionner ${o.id}`}
                    />
                  ) : (
                    <span className="hidden w-4 shrink-0 md:block" />
                  )}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-secondary">{o.id}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta[o.status].cls}`}
                      >
                        {statusMeta[o.status].label}
                      </span>
                      <span className="text-[11px] text-neutral-500">{timeAgo(o.createdAt)}</span>
                    </div>
                    <p className="mt-1 truncate text-sm text-secondary">
                      {o.qty}× {o.productName}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500">
                      <span className="font-medium text-secondary">{o.customer}</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {o.city}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {o.phone}
                      </span>
                    </div>
                    {o.carrierName && (
                      <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-lg bg-neutral-50 px-2.5 py-1.5 text-[11px]">
                        <Truck className="h-3.5 w-3.5 text-primary" />
                        <span className="font-semibold text-secondary">{o.carrierName}</span>
                        <span className="font-mono text-neutral-600">{o.tracking}</span>
                        <button
                          onClick={() => navigator.clipboard?.writeText(o.tracking ?? "")}
                          className="text-neutral-400 hover:text-primary"
                          aria-label="Copier le numéro de suivi"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-stretch gap-2 md:w-56 md:items-end">
                    <p className="text-lg font-black text-secondary md:text-right">{o.total} DT</p>
                    <div className="flex flex-wrap gap-1.5 md:justify-end">
                      {o.status === "en-attente" && (
                        <>
                          <ActionBtn
                            primary
                            icon={Check}
                            label="Confirmer"
                            onClick={() => setOrderStatus(o.id, "confirmee")}
                          />
                          <ActionBtn
                            icon={X}
                            label="Annuler"
                            danger
                            onClick={() => setOrderStatus(o.id, "annulee")}
                          />
                        </>
                      )}
                      {o.status === "confirmee" && (
                        <ActionBtn
                          primary
                          icon={Truck}
                          label="Expédier"
                          onClick={() => setShipTarget([o.id])}
                        />
                      )}
                      {o.status === "expediee" && (
                        <ActionBtn
                          primary
                          icon={PackageCheck}
                          label="Marquer livrée"
                          onClick={() => setOrderStatus(o.id, "livree")}
                        />
                      )}
                      <a
                        href={`tel:${o.phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary"
                      >
                        <Phone className="h-3.5 w-3.5" /> Appeler
                      </a>
                      <a
                        href={`https://wa.me/${o.phone.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-green-500 hover:text-green-600"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                      <button
                        onClick={() => setDetail(o)}
                        className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" /> Détails
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-secondary">Aucune commande</p>
              <p className="mt-1 text-xs text-neutral-500">
                Vos futures commandes apparaîtront ici.
              </p>
            </div>
          )}
        </div>
      </div>

      {shipTarget && (
        <ShipModal
          orderIds={shipTarget}
          onClose={() => setShipTarget(null)}
          onDone={() => {
            setSelected([]);
            setShipTarget(null);
          }}
        />
      )}
      {detail && <DetailModal order={detail} onClose={() => setDetail(null)} />}
    </DashboardLayout>
  );
}

function ActionBtn({
  icon: Icon,
  label,
  onClick,
  primary,
  danger,
}: {
  icon: typeof Check;
  label: string;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
}) {
  const cls = primary
    ? "bg-primary text-primary-foreground hover:opacity-90"
    : danger
      ? "border border-neutral-300 bg-white text-neutral-600 hover:border-red-400 hover:text-red-600"
      : "border border-neutral-300 bg-white text-secondary hover:border-primary hover:text-primary";
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${cls}`}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

function ShipModal({
  orderIds,
  onClose,
  onDone,
}: {
  orderIds: string[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { carriers } = useShippingCarriers();
  const active = carriers.filter((c) => c.active);
  const [carrierId, setCarrierId] = useState(active[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = () => {
    if (!carrierId) return;
    setLoading(true);
    setTimeout(() => {
      dispatchOrderToCarrier(orderIds, carrierId);
      setLoading(false);
      setDone(true);
      setTimeout(onDone, 1100);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        {done ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Check className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-secondary">
              {orderIds.length} commande{orderIds.length > 1 ? "s" : ""} transmise
              {orderIds.length > 1 ? "s" : ""} au transporteur
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Les numéros de suivi ont été générés automatiquement.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-secondary">
                  Expédier {orderIds.length} commande{orderIds.length > 1 ? "s" : ""}
                </h3>
                <p className="text-xs text-neutral-500">
                  Choisissez le transporteur qui prendra en charge le colis.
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

            {active.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-neutral-300 p-5 text-center">
                <Truck className="mx-auto h-6 w-6 text-neutral-400" />
                <p className="mt-2 text-sm font-semibold text-secondary">
                  Aucun transporteur actif
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Connectez une société de livraison pour expédier vos commandes.
                </p>
                <Link
                  to="/dashboard/shipping"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  <Truck className="h-3.5 w-3.5" /> Aller à la livraison
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-4 space-y-2">
                  {active.map((c) => (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                        carrierId === c.id
                          ? "border-primary bg-primary/5"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="carrier"
                        checked={carrierId === c.id}
                        onChange={() => setCarrierId(c.id)}
                        className="h-4 w-4 accent-[var(--color-primary,#005bfd)]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-secondary">{c.name}</p>
                        <p className="text-[11px] text-neutral-500">
                          {c.fee} DT / colis · {c.delay}
                        </p>
                      </div>
                    </label>
                  ))}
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
                    disabled={loading || !carrierId}
                    className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {loading ? "Transmission…" : "Confirmer l'expédition"}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function DetailModal({ order, onClose }: { order: StoreOrder; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-secondary">{order.id}</h3>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta[order.status].cls}`}
            >
              {statusMeta[order.status].label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-secondary"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-4 divide-y divide-neutral-100 text-sm">
          <Row label="Client" value={order.customer} />
          <Row label="Téléphone" value={order.phone} />
          <Row label="Ville" value={order.city} />
          <Row label="Produit" value={`${order.qty}× ${order.productName}`} />
          <Row label="Total" value={`${order.total} DT`} />
          <Row label="Reçue" value={timeAgo(order.createdAt)} />
          {order.carrierName && <Row label="Transporteur" value={order.carrierName} />}
          {order.tracking && <Row label="Suivi" value={order.tracking} />}
        </dl>

        <div className="mt-5 flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-neutral-50"
          >
            <Printer className="h-4 w-4" /> Bordereau
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="truncate text-sm font-semibold text-secondary">{value}</dd>
    </div>
  );
}
