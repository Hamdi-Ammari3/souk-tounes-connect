import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Store,
  Phone,
  Globe,
  Upload,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Sparkles,
  MessageCircle,
  Star,
  MapPin,
  Package,
  Rocket,
  TrendingUp,
  X,
  Image as ImageIcon,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { createStoreSession } from "@/lib/store-session";


export const Route = createFileRoute("/sell")({
  head: () => ({
    meta: [
      { title: "Devenir vendeur — Créer ma boutique | T-Shop" },
      {
        name: "description",
        content:
          "Créez votre boutique en ligne sur T-Shop en quelques minutes et vendez vos produits partout en Tunisie. Sans frais fixes, sans engagement.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Devenir vendeur — T-Shop" },
      {
        property: "og:description",
        content:
          "Ouvrez votre boutique .tunyshop.com et commencez à vendre dès aujourd'hui.",
      },
    ],
  }),
  component: SellPage,
});

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32);
}

function SellPage() {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [logo, setLogo] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [hasWhatsapp, setHasWhatsapp] = useState(true);
  const [description, setDescription] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendIn, setResendIn] = useState(45);
  const [done, setDone] = useState(false);

  const autoSlug = slugify(storeName);
  const slug = (slugTouched ? customSlug : autoSlug) || "";
  const domain = slug ? `${slug}.tunyshop.com` : "maboutique.tunyshop.com";
  const initial = (storeName.trim()[0] || "T").toUpperCase();

  const canSubmit =
    storeName.trim().length >= 2 &&
    slug.length >= 2 &&
    /^[0-9]{8}$/.test(phone.trim());
  const otpFilled = otp.every((d) => d.length === 1);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setLogo(String(ev.target?.result || ""));
    reader.readAsDataURL(file);
  };

  const startResendTimer = () => {
    setResendIn(45);
    const t = setInterval(() => {
      setResendIn((r) => {
        if (r <= 1) {
          clearInterval(t);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setShowOtp(true);
    setOtp(["", "", "", "", "", ""]);
    startResendTimer();
  };

  const handleOtpChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[i] = digit;
    setOtp(next);
    if (digit && i < 5) {
      document.getElementById(`sotp-${i + 1}`)?.focus();
    }
  };

  const handleOtpKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      (document.getElementById(`sotp-${i - 1}`) as HTMLInputElement | null)?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpFilled) return;
    createStoreSession({
      name: storeName.trim(),
      slug,
      logo,
      phone: phone.trim(),
      hasWhatsapp,
      description: description.trim(),
    });
    setDone(true);
    setTimeout(() => navigate({ to: "/dashboard" }), 2000);
  };


  const previewProducts = useMemo(
    () => [
      { name: "Produit vedette", price: "89 DT" },
      { name: "Nouveauté", price: "129 DT" },
      { name: "Best-seller", price: "59 DT" },
      { name: "Coup de cœur", price: "199 DT" },
    ],
    [],
  );

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Retour à l'accueil
            </Link>
            <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Store className="h-3.5 w-3.5" /> Espace vendeurs
                </span>
                <h1 className="mt-3 text-3xl font-extrabold leading-tight text-secondary md:text-4xl">
                  Créez votre boutique en ligne en quelques minutes
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                  Choisissez votre nom de domaine{" "}
                  <span className="font-semibold text-secondary">
                    .tunyshop.com
                  </span>
                  , personnalisez votre boutique et commencez à vendre à toute la
                  Tunisie.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 font-medium text-secondary">
                  <Rocket className="h-3.5 w-3.5 text-primary" /> Sans frais fixes
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 font-medium text-secondary">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Paiements
                  sécurisés
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 font-medium text-secondary">
                  <TrendingUp className="h-3.5 w-3.5 text-primary" /> +150K
                  acheteurs/mois
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Form + Live preview */}
        <section className="mx-auto max-w-7xl px-4 py-8 md:py-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm md:p-8"
            >
              <div className="mb-6">
                <h2 className="text-xl font-bold text-secondary">
                  Informations de votre boutique
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Ces informations seront affichées publiquement sur votre
                  boutique.
                </p>
              </div>

              {/* Logo */}
              <div className="mb-5">
                <label className="mb-1.5 block text-xs font-semibold text-secondary">
                  Logo de la boutique{" "}
                  <span className="font-normal text-neutral-400">
                    (optionnel)
                  </span>
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-3xl font-black text-white ring-2 ring-neutral-200">
                    {logo ? (
                      <img
                        src={logo}
                        alt="Logo"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{initial}</span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <label className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary">
                      <Upload className="h-3.5 w-3.5" />
                      {logo ? "Changer le logo" : "Téléverser un logo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                    {logo && (
                      <button
                        type="button"
                        onClick={() => setLogo(null)}
                        className="inline-flex w-fit items-center gap-1 text-xs text-neutral-500 hover:text-red-600"
                      >
                        <X className="h-3 w-3" /> Retirer
                      </button>
                    )}
                    <p className="text-[11px] text-neutral-500">
                      Sans logo, la première lettre de votre boutique sera
                      utilisée comme avatar.
                    </p>
                  </div>
                </div>
              </div>

              {/* Store name */}
              <div className="mb-5">
                <label className="mb-1.5 block text-xs font-semibold text-secondary">
                  Nom de la boutique
                </label>
                <div className="flex items-center rounded-lg border border-neutral-300 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <span className="flex h-11 w-11 items-center justify-center text-neutral-500">
                    <Store className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Ex : Ma Boutique Tunis"
                    maxLength={40}
                    className="h-11 flex-1 bg-transparent pr-3 text-sm outline-none"
                  />
                </div>
              </div>

              {/* Domain */}
              <div className="mb-5">
                <label className="mb-1.5 block text-xs font-semibold text-secondary">
                  Nom de domaine de la boutique
                </label>
                <div className="flex items-stretch overflow-hidden rounded-lg border border-neutral-300 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <span className="flex items-center justify-center border-r border-neutral-200 px-3 text-neutral-500">
                    <Globe className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setCustomSlug(slugify(e.target.value));
                    }}
                    placeholder="maboutique"
                    className="h-11 flex-1 bg-transparent px-3 text-sm outline-none"
                  />
                  <span className="flex items-center bg-neutral-50 px-3 text-sm font-semibold text-secondary">
                    .tunyshop.com
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-500">
                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                  Votre boutique sera accessible sur{" "}
                  <span className="font-semibold text-secondary">{domain}</span>
                </p>
              </div>

              {/* Phone */}
              <div className="mb-5">
                <label className="mb-1.5 block text-xs font-semibold text-secondary">
                  Numéro de téléphone du vendeur
                </label>
                <div className="flex items-center rounded-lg border border-neutral-300 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <span className="flex h-11 items-center gap-2 border-r border-neutral-200 px-3 text-sm font-medium text-secondary">
                    <span className="text-base">🇹🇳</span> +216
                  </span>
                  <span className="flex h-11 w-9 items-center justify-center text-neutral-500">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={8}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 8))
                    }
                    placeholder="12 345 678"
                    className="h-11 flex-1 bg-transparent pr-3 text-sm outline-none"
                  />
                </div>
                <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                  <input
                    type="checkbox"
                    checked={hasWhatsapp}
                    onChange={(e) => setHasWhatsapp(e.target.checked)}
                    className="mt-0.5 h-4 w-4 cursor-pointer accent-primary"
                  />
                  <span className="flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-secondary">
                      <MessageCircle className="h-3.5 w-3.5 text-green-600" />
                      Ce numéro est lié à un compte WhatsApp
                    </span>
                    <span className="mt-0.5 block text-[11px] text-neutral-500">
                      Les acheteurs pourront vous contacter directement sur
                      WhatsApp depuis votre boutique.
                    </span>
                  </span>
                </label>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="mb-1.5 block text-xs font-semibold text-secondary">
                  Description courte{" "}
                  <span className="font-normal text-neutral-400">
                    (optionnel)
                  </span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 160))}
                  placeholder="Décrivez votre boutique en une phrase"
                  rows={2}
                  className="w-full resize-none rounded-lg border border-neutral-300 bg-white p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <p className="mt-1 text-right text-[11px] text-neutral-400">
                  {description.length}/160
                </p>
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                <Sparkles className="h-4 w-4" />
                Créer ma boutique
              </button>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-neutral-500">
                En créant votre boutique, vous acceptez les{" "}
                <a href="#" className="text-primary hover:underline">
                  conditions vendeurs
                </a>{" "}
                et la{" "}
                <a href="#" className="text-primary hover:underline">
                  politique de commissions
                </a>{" "}
                de T-Shop.
              </p>
            </form>

            {/* Live preview */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 animate-pulse rounded-full bg-primary" />
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Aperçu en direct
                  </p>
                </div>
                <span className="text-[11px] text-neutral-400">
                  Ce que verront vos clients
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                {/* Browser chrome */}
                <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  <div className="ml-2 flex-1 truncate rounded-md bg-white px-3 py-1 text-[11px] text-neutral-500 ring-1 ring-neutral-200">
                    https://{domain}
                  </div>
                </div>

                {/* Store banner */}
                <div className="relative h-28 bg-gradient-to-br from-primary via-primary to-secondary">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                </div>

                {/* Store header */}
                <div className="relative px-5 pb-5">
                  <div className="-mt-10 flex items-end gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-3xl font-black text-white ring-4 ring-white shadow-md">
                      {logo ? (
                        <img
                          src={logo}
                          alt="Logo"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>{initial}</span>
                      )}
                    </div>
                    <div className="flex-1 pb-1">
                      <h3 className="truncate text-lg font-bold text-secondary">
                        {storeName || "Nom de votre boutique"}
                      </h3>
                      <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                        <Globe className="h-3 w-3" /> {domain}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-neutral-600">
                    {description ||
                      "Votre description apparaîtra ici pour présenter votre boutique aux clients."}
                  </p>

                  {/* Meta row */}
                  <div className="mt-4 grid grid-cols-3 gap-2 border-y border-neutral-100 py-3 text-center">
                    <div>
                      <p className="flex items-center justify-center gap-1 text-xs font-bold text-secondary">
                        <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                        Nouveau
                      </p>
                      <p className="text-[10px] text-neutral-500">Note</p>
                    </div>
                    <div>
                      <p className="flex items-center justify-center gap-1 text-xs font-bold text-secondary">
                        <Package className="h-3.5 w-3.5" /> 0
                      </p>
                      <p className="text-[10px] text-neutral-500">Produits</p>
                    </div>
                    <div>
                      <p className="flex items-center justify-center gap-1 text-xs font-bold text-secondary">
                        <MapPin className="h-3.5 w-3.5" /> Tunisie
                      </p>
                      <p className="text-[10px] text-neutral-500">Localisation</p>
                    </div>
                  </div>

                  {/* Contact buttons */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-semibold text-white">
                      <Phone className="h-3 w-3" />
                      {phone ? `+216 ${phone}` : "+216 · · ·"}
                    </span>
                    {hasWhatsapp && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1.5 text-[11px] font-semibold text-white">
                        <MessageCircle className="h-3 w-3" /> WhatsApp
                      </span>
                    )}
                  </div>

                  {/* Products preview */}
                  <div className="mt-5">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      Vos produits apparaîtront ici
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {previewProducts.map((p, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50 p-2"
                        >
                          <div className="flex aspect-square items-center justify-center rounded bg-white text-neutral-300">
                            <ImageIcon className="h-6 w-6" />
                          </div>
                          <p className="mt-1.5 truncate text-[11px] font-medium text-secondary">
                            {p.name}
                          </p>
                          <p className="text-[11px] font-bold text-primary">
                            {p.price}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-500">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Vérification par SMS requise pour activer votre boutique.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* OTP Modal */}
      {showOtp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl md:p-8">
            {!done ? (
              <>
                <div className="mb-5 flex items-start justify-between">
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <KeyRound className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-secondary">
                      Vérifiez votre numéro
                    </h3>
                    <p className="mt-1 text-sm text-neutral-600">
                      Un code à 6 chiffres a été envoyé au{" "}
                      <span className="font-semibold text-secondary">
                        +216{" "}
                        {phone.replace(/(\d{2})(\d{3})(\d{3})/, "$1 $2 $3")}
                      </span>
                      .
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowOtp(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-secondary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleVerify} className="space-y-5">
                  <div className="flex gap-2">
                    {otp.map((d, i) => (
                      <input
                        key={i}
                        id={`sotp-${i}`}
                        inputMode="numeric"
                        maxLength={1}
                        value={d}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKey(i, e)}
                        className="h-14 w-full rounded-lg border border-neutral-300 bg-white text-center text-2xl font-bold text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={!otpFilled}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-neutral-300"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Vérifier et créer ma
                    boutique
                  </button>

                  <div className="text-center text-xs text-neutral-500">
                    {resendIn > 0 ? (
                      <>
                        Vous n'avez pas reçu le code ? Renvoyer dans{" "}
                        <span className="font-semibold text-secondary">
                          {resendIn}s
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={startResendTimer}
                        className="font-semibold text-primary hover:underline"
                      >
                        Renvoyer le code
                      </button>
                    )}
                  </div>
                </form>
              </>
            ) : (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="mt-5 text-2xl font-bold text-secondary">
                  Boutique créée avec succès !
                </h3>
                <p className="mt-2 text-sm text-neutral-600">
                  Votre boutique{" "}
                  <span className="font-semibold text-secondary">
                    {storeName}
                  </span>{" "}
                  est en ligne sur{" "}
                  <span className="font-semibold text-primary">{domain}</span>.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5" /> Redirection en cours...
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
