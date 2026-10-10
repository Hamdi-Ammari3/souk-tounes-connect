import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  MapPin,
  Phone,
  User,
  Mail,
  Lock,
  CheckCircle2,
  X,
  ArrowLeft,
  Tag,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCartLines, clearCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      {
            "title": "Finaliser ma commande — T-Shop"
      },
      {
            "name": "description",
            "content": "Renseignez votre adresse de livraison et confirmez votre commande T-Shop."
      },
      {
            "property": "og:title",
            "content": "Finaliser ma commande — T-Shop"
      },
      {
            "property": "og:description",
            "content": "Renseignez votre adresse de livraison et confirmez votre commande T-Shop."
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
  component: CheckoutPage,
});

const tiles = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];

// Mock Tunisian governorates + delegations
const GOUVERNORATS: Record<string, string[]> = {
  Tunis: ["Bab Bhar", "Bab Souika", "Carthage", "La Marsa", "Le Bardo", "El Menzah"],
  Ariana: ["Ariana Ville", "Raoued", "Sidi Thabet", "La Soukra", "Ettadhamen"],
  "Ben Arous": ["Ben Arous", "El Mourouj", "Hammam Lif", "Radès", "Mégrine"],
  Manouba: ["Manouba", "Den Den", "Douar Hicher", "Oued Ellil", "Tebourba"],
  Nabeul: ["Nabeul", "Hammamet", "Kelibia", "Menzel Temime", "Korba", "Dar Chaâbane"],
  Zaghouan: ["Zaghouan", "Zriba", "Bir Mcherga", "El Fahs", "Nadhour"],
  Bizerte: ["Bizerte Nord", "Bizerte Sud", "Menzel Bourguiba", "Mateur", "Ras Jebel"],
  Béja: ["Béja Nord", "Béja Sud", "Testour", "Medjez el-Bab", "Nefza"],
  Jendouba: ["Jendouba", "Tabarka", "Aïn Draham", "Fernana", "Bou Salem"],
  "Le Kef": ["Le Kef Est", "Le Kef Ouest", "Dahmani", "Tajerouine", "Sakiet Sidi Youssef"],
  Siliana: ["Siliana Nord", "Siliana Sud", "Bou Arada", "Gaâfour", "Makthar"],
  Sousse: ["Sousse Médina", "Sousse Jawhara", "Hammam Sousse", "Kalaâ Kebira", "Msaken"],
  Monastir: ["Monastir", "Ksar Hellal", "Moknine", "Jemmal", "Sahline"],
  Mahdia: ["Mahdia", "Bou Merdes", "Ksour Essef", "Chebba", "El Jem"],
  Sfax: ["Sfax Ville", "Sfax Sud", "Sakiet Ezzit", "Thyna", "Sfax Ouest"],
  Kairouan: ["Kairouan Nord", "Kairouan Sud", "Chebika", "Sbikha", "Haffouz"],
  Kasserine: ["Kasserine Nord", "Kasserine Sud", "Sbeitla", "Fériana", "Thala"],
  "Sidi Bouzid": ["Sidi Bouzid Est", "Sidi Bouzid Ouest", "Regueb", "Bir El Hafey"],
  Gabès: ["Gabès Médina", "Gabès Sud", "Mareth", "Matmata", "El Hamma"],
  Médenine: ["Médenine Nord", "Médenine Sud", "Ben Guerdane", "Djerba Houmt Souk", "Zarzis"],
  Tataouine: ["Tataouine Nord", "Tataouine Sud", "Ghomrassen", "Remada", "Bir Lahmar"],
  Gafsa: ["Gafsa Nord", "Gafsa Sud", "Métlaoui", "Redeyef", "Moularès"],
  Tozeur: ["Tozeur", "Nefta", "Degache", "Hazoua", "Tameghza"],
  Kébili: ["Kébili Nord", "Kébili Sud", "Douz Nord", "Douz Sud", "Souk Lahad"],
};
const GOV_LIST = Object.keys(GOUVERNORATS);

function formatPrice(v: number) {
  return `${v.toFixed(v % 1 === 0 ? 0 : 3)} DT`;
}

function CheckoutPage() {
  const { lines, hydrated } = useCartLines();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    gov: "",
    delegation: "",
    address: "",
    notes: "",
    payment: "cod" as "cod" | "card",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [success, setSuccess] = useState(false);

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const shipping = lines.length === 0 ? 0 : subtotal >= 200 ? 0 : 7;
  const savings = lines.reduce(
    (s, l) =>
      s + (l.product.oldPrice ? (l.product.oldPrice - l.product.price) * l.qty : 0),
    0,
  );
  const total = subtotal + shipping;
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);

  const delegations = useMemo(
    () => (form.gov ? GOUVERNORATS[form.gov] ?? [] : []),
    [form.gov],
  );

  function setField<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "Prénom requis";
    if (!form.lastName.trim()) e.lastName = "Nom requis";
    if (!/^\+?\d[\d\s]{7,}$/.test(form.phone.trim()))
      e.phone = "Numéro de téléphone invalide";
    if (!form.gov) e.gov = "Sélectionnez un gouvernorat";
    if (!form.delegation) e.delegation = "Sélectionnez une délégation";
    if (form.address.trim().length < 6) e.address = "Adresse trop courte";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setOtp(["", "", "", "", "", ""]);
    setOtpError("");
    setShowOtp(true);
  }

  function handleVerify() {
    const code = otp.join("");
    if (code.length !== 6) {
      setOtpError("Saisissez les 6 chiffres reçus par SMS.");
      return;
    }
    setShowOtp(false);
    setSuccess(true);
    clearCart();
  }

  // Empty cart redirect state
  if (hydrated && lines.length === 0 && !success) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Header isLoggedIn={false} />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="rounded-xl bg-white p-10 ring-1 ring-black/5">
            <h1 className="text-2xl font-extrabold text-foreground">
              Votre panier est vide
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Ajoutez des produits à votre panier avant de passer commande.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              Découvrir les produits
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Header isLoggedIn={true} />
        <main className="mx-auto max-w-2xl px-4 py-16">
          <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-black/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-foreground">
              Commande confirmée !
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Merci {form.firstName}. Un compte T-Shop a été créé avec le
              numéro <span className="font-semibold text-foreground">{form.phone}</span>.
              Vous recevrez un SMS de confirmation dès l'expédition.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
              >
                Retour à l'accueil
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Header isLoggedIn={false} />

      {/* Breadcrumb */}
      <div className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-3 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Accueil
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/cart" className="hover:text-primary">
            Mon panier
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-foreground">Commande</span>
        </nav>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate({ to: "/cart" })}
              className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Retour au panier
            </button>
            <h1 className="text-2xl font-extrabold text-foreground md:text-3xl">
              Finaliser ma commande
            </h1>
          </div>
          <ol className="hidden items-center gap-2 text-xs font-semibold md:flex">
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                1
              </span>
              Panier
            </li>
            <span className="text-muted-foreground">—</span>
            <li className="flex items-center gap-2 text-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                2
              </span>
              Livraison
            </li>
            <span className="text-muted-foreground">—</span>
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-foreground">
                3
              </span>
              Vérification
            </li>
          </ol>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Form */}
          <section className="space-y-4 lg:col-span-8">
            {/* Contact */}
            <div className="rounded-xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <h2 className="text-base font-bold text-foreground">
                  Informations personnelles
                </h2>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field
                  label="Prénom"
                  value={form.firstName}
                  onChange={(v) => setField("firstName", v)}
                  error={errors.firstName}
                  placeholder="Mohamed"
                />
                <Field
                  label="Nom"
                  value={form.lastName}
                  onChange={(v) => setField("lastName", v)}
                  error={errors.lastName}
                  placeholder="Ben Ali"
                />
                <Field
                  label="Numéro de téléphone"
                  value={form.phone}
                  onChange={(v) => setField("phone", v)}
                  error={errors.phone}
                  placeholder="+216 20 000 000"
                  icon={<Phone className="h-4 w-4" />}
                  hint="Un code de vérification sera envoyé à ce numéro."
                  inputMode="tel"
                />
                <Field
                  label="Email (optionnel)"
                  value={form.email}
                  onChange={(v) => setField("email", v)}
                  placeholder="vous@email.com"
                  icon={<Mail className="h-4 w-4" />}
                  inputMode="email"
                />
              </div>
            </div>

            {/* Address */}
            <div className="rounded-xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <h2 className="text-base font-bold text-foreground">
                  Adresse de livraison
                </h2>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SelectField
                  label="Gouvernorat"
                  value={form.gov}
                  onChange={(v) => {
                    setField("gov", v);
                    setField("delegation", "");
                  }}
                  error={errors.gov}
                  options={GOV_LIST}
                  placeholder="Sélectionnez un gouvernorat"
                />
                <SelectField
                  label="Délégation"
                  value={form.delegation}
                  onChange={(v) => setField("delegation", v)}
                  error={errors.delegation}
                  options={delegations}
                  placeholder={
                    form.gov ? "Sélectionnez une délégation" : "Choisissez d'abord un gouvernorat"
                  }
                  disabled={!form.gov}
                />
              </div>
              <div className="mt-3">
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Adresse détaillée
                </label>
                <textarea
                  rows={3}
                  value={form.address}
                  onChange={(e) => setField("address", e.target.value)}
                  placeholder="Rue, immeuble, étage, code postal, points de repère..."
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-primary ${
                    errors.address ? "border-destructive" : "border-input"
                  }`}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-destructive">{errors.address}</p>
                )}
              </div>
              <div className="mt-3">
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Note pour le livreur (optionnel)
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                  placeholder="Ex : Appeler à l'arrivée"
                  className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Payment */}
            <div className="rounded-xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <h2 className="text-base font-bold text-foreground">Mode de paiement</h2>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <PayOption
                  active={form.payment === "cod"}
                  onClick={() => setField("payment", "cod")}
                  title="Paiement à la livraison"
                  desc="Payez en espèces à la réception."
                />
                <PayOption
                  active={form.payment === "card"}
                  onClick={() => setField("payment", "card")}
                  title="Carte bancaire"
                  desc="Paiement sécurisé en ligne."
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 text-xs text-muted-foreground ring-1 ring-black/5">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Livraison offerte dès 200 DT
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Vérification par SMS
              </span>
              <span className="inline-flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-primary" />
                Retour gratuit 14 jours
              </span>
            </div>
          </section>

          {/* Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-4 space-y-4">
              <div className="rounded-xl bg-white ring-1 ring-black/5">
                <div className="border-b px-5 py-4">
                  <h2 className="text-base font-bold text-foreground">
                    Récapitulatif de commande
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {itemCount} article{itemCount > 1 ? "s" : ""}
                  </p>
                </div>
                <ul className="max-h-72 divide-y overflow-y-auto">
                  {lines.map((line, i) => {
                    const tile = tiles[i % 4];
                    return (
                      <li key={line.id} className="flex gap-3 p-4">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-black/5">
                          <img
                            src={line.product.image}
                            alt={line.product.name}
                            className="absolute inset-0 h-[200%] w-[200%] max-w-none object-cover"
                            style={{ objectPosition: tile }}
                          />
                          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                            {line.qty}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-center">
                          <p className="line-clamp-2 text-xs font-semibold text-foreground">
                            {line.product.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {formatPrice(line.product.price)} × {line.qty}
                          </p>
                        </div>
                        <div className="shrink-0 text-right text-sm font-bold text-foreground">
                          {formatPrice(line.product.price * line.qty)}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="border-t px-5 py-4">
                  <dl className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Sous-total</dt>
                      <dd className="font-semibold text-foreground">
                        {formatPrice(subtotal)}
                      </dd>
                    </div>
                    {savings > 0 && (
                      <div className="flex items-center justify-between">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Tag className="h-3.5 w-3.5 text-primary" />
                          Économies
                        </dt>
                        <dd className="font-semibold text-primary">
                          -{formatPrice(savings)}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Livraison</dt>
                      <dd className="font-semibold text-foreground">
                        {shipping === 0 ? (
                          <span className="text-primary">Gratuite</span>
                        ) : (
                          formatPrice(shipping)
                        )}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex items-baseline justify-between border-t pt-3">
                    <span className="text-sm font-semibold text-foreground">Total TTC</span>
                    <span className="text-2xl font-extrabold text-primary">
                      {formatPrice(total)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                  >
                    <Lock className="h-4 w-4" />
                    Confirmer la commande
                  </button>
                  <p className="mt-2 text-center text-[11px] text-muted-foreground">
                    En confirmant, vous acceptez nos conditions générales et
                    recevrez un SMS de vérification.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </main>

      {showOtp && (
        <OtpModal
          phone={form.phone}
          otp={otp}
          setOtp={setOtp}
          error={otpError}
          onClose={() => setShowOtp(false)}
          onVerify={handleVerify}
        />
      )}

      <Footer />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  icon,
  hint,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  hint?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-foreground">{label}</label>
      <div
        className={`flex items-center rounded-lg border bg-white ${
          error ? "border-destructive" : "border-input"
        } focus-within:border-primary`}
      >
        {icon && (
          <span className="pl-3 text-muted-foreground" aria-hidden>
            {icon}
          </span>
        )}
        <input
          type="text"
          value={value}
          inputMode={inputMode}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-lg bg-transparent px-3 py-2 text-sm outline-none"
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  error,
  options,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  options: string[];
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-foreground">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-muted/50 disabled:text-muted-foreground ${
          error ? "border-destructive" : "border-input"
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function PayOption({
  active,
  onClick,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${
        active
          ? "border-primary bg-primary/5 ring-1 ring-primary"
          : "border-input hover:border-primary/40"
      }`}
    >
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          active ? "border-primary" : "border-muted-foreground"
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-primary" />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{desc}</span>
      </span>
    </button>
  );
}

function OtpModal({
  phone,
  otp,
  setOtp,
  error,
  onClose,
  onVerify,
}: {
  phone: string;
  otp: string[];
  setOtp: (v: string[]) => void;
  error: string;
  onClose: () => void;
  onVerify: () => void;
}) {
  function setDigit(i: number, v: string) {
    const clean = v.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[i] = clean;
    setOtp(next);
    if (clean && i < 5) {
      const el = document.getElementById(`otp-${i + 1}`);
      el?.focus();
    }
  }
  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      const el = document.getElementById(`otp-${i - 1}`);
      el?.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-black/5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Phone className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-foreground">
                Vérification du numéro
              </h2>
              <p className="text-xs text-muted-foreground">Étape 3 sur 3</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Nous avons envoyé un code à 6 chiffres au{" "}
          <span className="font-semibold text-foreground">{phone}</span>. Saisissez-le
          ci-dessous pour confirmer votre commande et créer votre compte T-Shop.
        </p>

        <div className="mt-5 flex justify-center gap-2">
          {otp.map((d, i) => (
            <input
              key={i}
              id={`otp-${i}`}
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              className="h-12 w-10 rounded-lg border border-input bg-white text-center text-lg font-bold text-foreground outline-none focus:border-primary sm:w-11"
            />
          ))}
        </div>

        {error && (
          <p className="mt-2 text-center text-xs text-destructive">{error}</p>
        )}

        <button
          type="button"
          onClick={onVerify}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
        >
          <CheckCircle2 className="h-4 w-4" />
          Vérifier et confirmer
        </button>

        <div className="mt-3 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-muted-foreground hover:text-foreground"
          >
            Modifier le numéro
          </button>
          <button
            type="button"
            className="font-semibold text-primary hover:underline"
          >
            Renvoyer le code
          </button>
        </div>

        <p className="mt-4 rounded-lg bg-muted/50 p-3 text-center text-[11px] text-muted-foreground">
          <ShieldCheck className="mr-1 inline h-3 w-3 text-primary" />
          Un compte T-Shop sera automatiquement créé et connecté avec ce numéro.
        </p>
      </div>
    </div>
  );
}
