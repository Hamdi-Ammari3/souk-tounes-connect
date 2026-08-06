import { useMemo, useState } from "react";
import { X, MapPin, Phone, User, ShieldCheck, Banknote, Loader2, CheckCircle2, Truck } from "lucide-react";
import { GOUVERNORATS, GOV_LIST } from "@/lib/tunisia";
import { SHOP_SHIPPING_FEE, placeShopOrder, type ShopCartItem } from "@/lib/shop-cart";

function formatPrice(v: number) {
  return `${v.toFixed(v % 1 === 0 ? 0 : 3)} DT`;
}

type Props = {
  open: boolean;
  onClose: () => void;
  items: ShopCartItem[];
  subtotal: number;
  storeName: string;
};

export function ShopCheckout({ open, onClose, items, subtotal, storeName }: Props) {
  const [step, setStep] = useState<"form" | "otp" | "done">("form");
  const [form, setForm] = useState({ name: "", phone: "", gov: "", delegation: "", address: "", payment: "cod" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");

  const delegations = useMemo(() => (form.gov ? GOUVERNORATS[form.gov] ?? [] : []), [form.gov]);
  const total = subtotal + SHOP_SHIPPING_FEE;

  if (!open) return null;

  const set = (k: string, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const submitForm = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 3) e.name = "Entrez votre nom complet";
    if (!/^[0-9]{8}$/.test(form.phone.replace(/\s/g, ""))) e.phone = "8 chiffres requis";
    if (!form.gov) e.gov = "Sélectionnez un gouvernorat";
    if (!form.delegation) e.delegation = "Sélectionnez une délégation";
    if (form.address.trim().length < 8) e.address = "Adresse trop courte";
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
    }, 700);
  };

  const verify = () => {
    if (code.replace(/\D/g, "").length !== 6) {
      setErrors({ code: "Code à 6 chiffres" });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const order = placeShopOrder({
        customer: form.name.trim(),
        phone: `+216 ${form.phone.replace(/\s/g, "")}`,
        city: form.gov,
        items,
        total,
      });
      setOrderId(order.id);
      setLoading(false);
      setStep("done");
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-background shadow-2xl sm:rounded-2xl">
        {/* head */}
        <div className="sticky top-0 flex items-center justify-between border-b bg-background px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-foreground">
              {step === "done" ? "Commande confirmée" : step === "otp" ? "Vérification du numéro" : "Finaliser la commande"}
            </h2>
            <p className="text-xs text-muted-foreground">{storeName}</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-2 hover:bg-accent">
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === "form" && (
          <div className="grid gap-6 p-5 md:grid-cols-[1fr_18rem]">
            <div className="space-y-4">
              <Field label="Nom et prénom" icon={<User className="h-4 w-4" />} error={errors.name}>
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Ex : Ahmed Ben Ali"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </Field>

              <Field label="Numéro de téléphone" icon={<Phone className="h-4 w-4" />} error={errors.phone}>
                <span className="mr-2 text-sm font-semibold text-muted-foreground">+216</span>
                <input
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value.replace(/[^0-9]/g, "").slice(0, 8))}
                  placeholder="55 123 456"
                  inputMode="numeric"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Gouvernorat</label>
                  <select
                    value={form.gov}
                    onChange={(e) => {
                      set("gov", e.target.value);
                      set("delegation", "");
                    }}
                    className={`w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary ${
                      errors.gov ? "border-destructive" : "border-input"
                    }`}
                  >
                    <option value="">Sélectionnez…</option>
                    {GOV_LIST.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  {errors.gov && <p className="mt-1 text-[11px] text-destructive">{errors.gov}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Délégation</label>
                  <select
                    value={form.delegation}
                    onChange={(e) => set("delegation", e.target.value)}
                    disabled={!form.gov}
                    className={`w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-50 ${
                      errors.delegation ? "border-destructive" : "border-input"
                    }`}
                  >
                    <option value="">{form.gov ? "Sélectionnez…" : "Choisissez un gouvernorat"}</option>
                    {delegations.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  {errors.delegation && <p className="mt-1 text-[11px] text-destructive">{errors.delegation}</p>}
                </div>
              </div>

              <Field label="Adresse détaillée" icon={<MapPin className="h-4 w-4" />} error={errors.address}>
                <input
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  placeholder="Rue, immeuble, étage, repère…"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </Field>

              <div>
                <p className="mb-2 text-xs font-semibold text-foreground">Mode de paiement</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    { id: "cod", label: "Paiement à la livraison", desc: "Payez en espèces au livreur" },
                    { id: "card", label: "Carte bancaire", desc: "Paiement sécurisé en ligne" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => set("payment", p.id)}
                      className={`flex items-start gap-2 rounded-lg border p-3 text-left transition ${
                        form.payment === p.id ? "border-primary bg-primary/5" : "border-input hover:border-primary/40"
                      }`}
                    >
                      <Banknote className="mt-0.5 h-4 w-4 text-primary" />
                      <span>
                        <span className="block text-sm font-semibold text-foreground">{p.label}</span>
                        <span className="block text-[11px] text-muted-foreground">{p.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* summary */}
            <aside className="space-y-3 rounded-xl bg-muted/50 p-4">
              <h3 className="text-sm font-bold text-foreground">Récapitulatif</h3>
              <ul className="space-y-2">
                {items.map((i) => (
                  <li key={i.key} className="flex justify-between gap-2 text-xs">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{i.name}</span>
                      {i.option && <span className="block text-muted-foreground">{i.option}</span>}
                      <span className="text-muted-foreground">× {i.qty}</span>
                    </span>
                    <span className="font-semibold text-foreground">{formatPrice(i.unitPrice * i.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-1 border-t pt-3 text-xs">
                <Row label="Sous-total" value={formatPrice(subtotal)} />
                <Row label="Livraison" value={formatPrice(SHOP_SHIPPING_FEE)} />
              </div>
              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-sm font-bold text-foreground">Total</span>
                <span className="text-lg font-extrabold text-primary">{formatPrice(total)}</span>
              </div>
              <button
                onClick={submitForm}
                disabled={loading}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-70"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Confirmer la commande
              </button>
              <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <Truck className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                Livraison 24–72 h partout en Tunisie. Un SMS de vérification sera envoyé à votre numéro.
              </p>
            </aside>
          </div>
        )}

        {step === "otp" && (
          <div className="mx-auto max-w-sm p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Phone className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">Vérifiez votre numéro</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Nous avons envoyé un code à 6 chiffres au <strong className="text-foreground">+216 {form.phone}</strong>
            </p>
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setErrors({});
              }}
              inputMode="numeric"
              placeholder="••••••"
              className={`mt-5 w-full rounded-xl border bg-background py-3 text-center text-2xl font-bold tracking-[0.5em] outline-none focus:border-primary ${
                errors.code ? "border-destructive" : "border-input"
              }`}
            />
            {errors.code && <p className="mt-1 text-xs text-destructive">{errors.code}</p>}
            <button
              onClick={verify}
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Valider et envoyer la commande
            </button>
            <button
              onClick={() => setStep("form")}
              className="mt-3 text-xs font-medium text-muted-foreground hover:text-primary"
            >
              Modifier mes informations
            </button>
          </div>
        )}

        {step === "done" && (
          <div className="mx-auto max-w-md p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-foreground">Merci {form.name.split(" ")[0]} !</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Votre commande <strong className="text-foreground">{orderId}</strong> a été transmise à {storeName}.
              Vous serez contacté au +216 {form.phone} pour la confirmation.
            </p>
            <div className="mt-4 rounded-xl bg-muted/50 p-4 text-left text-xs text-muted-foreground">
              <Row label="Total à payer" value={formatPrice(total)} strong />
              <Row label="Livraison" value={`${form.delegation}, ${form.gov}`} />
              <Row label="Paiement" value={form.payment === "cod" ? "À la livraison" : "Carte bancaire"} />
            </div>
            <button
              onClick={onClose}
              className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              Continuer mes achats
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-bold text-foreground" : "font-semibold text-foreground"}>{value}</span>
    </div>
  );
}

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-foreground">{label}</label>
      <div
        className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 focus-within:border-primary ${
          error ? "border-destructive" : "border-input"
        }`}
      >
        <span className="text-muted-foreground">{icon}</span>
        {children}
      </div>
      {error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
