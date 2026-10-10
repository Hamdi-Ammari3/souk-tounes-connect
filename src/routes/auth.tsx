import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldCheck,
  Phone,
  User as UserIcon,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      {
            "title": "Connexion — T-Shop"
      },
      {
            "name": "description",
            "content": "Connectez-vous à T-Shop avec votre numéro de téléphone et un code de vérification."
      },
      {
            "property": "og:title",
            "content": "Connexion — T-Shop"
      },
      {
            "property": "og:description",
            "content": "Connectez-vous à T-Shop avec votre numéro de téléphone et un code de vérification."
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
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"form" | "otp" | "success">("form");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendIn, setResendIn] = useState(45);

  const canSubmit = fullName.trim().length >= 2 && /^[0-9]{8}$/.test(phone.trim());
  const otpFilled = otp.every((d) => d.length === 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setStep("otp");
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

  const handleOtpChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[i] = digit;
    setOtp(next);
    if (digit && i < 5) {
      const el = document.getElementById(`otp-${i + 1}`);
      el?.focus();
    }
  };

  const handleOtpKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      const el = document.getElementById(`otp-${i - 1}`) as HTMLInputElement | null;
      el?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpFilled) return;
    setStep("success");
    setTimeout(() => navigate({ to: "/" }), 1800);
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <Header />

      <main className="flex-1">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2 md:py-14">
          {/* Left: Brand / value props */}
          <aside className="hidden md:flex flex-col justify-between rounded-2xl bg-secondary p-8 text-white">
            <div>
              <Link to="/" className="inline-flex items-center gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground font-black text-2xl">
                  T
                </span>
                <span className="text-2xl font-bold tracking-tight">-Shop</span>
              </Link>
              <h1 className="mt-10 text-3xl font-bold leading-tight">
                Bienvenue sur la marketplace n°1 en Tunisie.
              </h1>
              <p className="mt-3 text-sm text-white/70">
                Connectez-vous en quelques secondes avec votre numéro de téléphone.
                Pas de mot de passe à retenir.
              </p>
            </div>

            <ul className="mt-10 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Connexion sécurisée par SMS</p>
                  <p className="text-white/60">
                    Un code unique envoyé à votre numéro tunisien.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Truck className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Suivi de vos commandes</p>
                  <p className="text-white/60">
                    Retrouvez votre historique et adresses de livraison.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Store className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Devenez vendeur</p>
                  <p className="text-white/60">
                    Ouvrez votre boutique et vendez partout en Tunisie.
                  </p>
                </div>
              </li>
            </ul>

            <p className="mt-10 text-xs text-white/50">
              © {new Date().getFullYear()} T-Shop — Tunis, Tunisie
            </p>
          </aside>

          {/* Right: Card */}
          <section className="flex items-center">
            <div className="w-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
              {step === "form" && (
                <>
                  <div className="mb-6">
                    <Link
                      to="/"
                      className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-primary"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Retour à l'accueil
                    </Link>
                    <h2 className="mt-3 text-2xl font-bold text-secondary">
                      Connexion / Inscription
                    </h2>
                    <p className="mt-1 text-sm text-neutral-600">
                      Renseignez votre nom et votre numéro de téléphone. Nous
                      vous enverrons un code de vérification par SMS.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-secondary">
                        Nom complet
                      </label>
                      <div className="flex items-center rounded-lg border border-neutral-300 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                        <span className="flex h-11 w-11 items-center justify-center text-neutral-500">
                          <UserIcon className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ex : Mohamed Ben Ali"
                          className="h-11 flex-1 bg-transparent pr-3 text-sm outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-secondary">
                        Numéro de téléphone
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
                      <p className="mt-1 text-[11px] text-neutral-500">
                        Numéro tunisien à 8 chiffres.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-neutral-300"
                    >
                      Recevoir le code SMS
                    </button>

                    <p className="text-center text-[11px] leading-relaxed text-neutral-500">
                      En continuant, vous acceptez les{" "}
                      <a href="#" className="text-primary hover:underline">
                        conditions d'utilisation
                      </a>{" "}
                      et la{" "}
                      <a href="#" className="text-primary hover:underline">
                        politique de confidentialité
                      </a>{" "}
                      de T-Shop.
                    </p>
                  </form>

                  <div className="mt-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-neutral-200" />
                    <span className="text-[11px] uppercase tracking-wider text-neutral-400">
                      Vendeur
                    </span>
                    <div className="h-px flex-1 bg-neutral-200" />
                  </div>

                  <a
                    href="#"
                    className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white text-sm font-semibold text-secondary transition-colors hover:border-primary hover:text-primary"
                  >
                    <Store className="h-4 w-4" /> Accès espace vendeur
                  </a>
                </>
              )}

              {step === "otp" && (
                <>
                  <div className="mb-6">
                    <button
                      onClick={() => setStep("form")}
                      className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-primary"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Modifier le numéro
                    </button>
                    <div className="mt-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <KeyRound className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-secondary">
                      Vérifiez votre numéro
                    </h2>
                    <p className="mt-1 text-sm text-neutral-600">
                      Nous avons envoyé un code à 6 chiffres au{" "}
                      <span className="font-semibold text-secondary">
                        +216 {phone.replace(/(\d{2})(\d{3})(\d{3})/, "$1 $2 $3")}
                      </span>
                      .
                    </p>
                  </div>

                  <form onSubmit={handleVerify} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-secondary">
                        Code de vérification
                      </label>
                      <div className="flex gap-2">
                        {otp.map((d, i) => (
                          <input
                            key={i}
                            id={`otp-${i}`}
                            inputMode="numeric"
                            maxLength={1}
                            value={d}
                            onChange={(e) => handleOtpChange(i, e.target.value)}
                            onKeyDown={(e) => handleOtpKey(i, e)}
                            className="h-14 w-full rounded-lg border border-neutral-300 bg-white text-center text-2xl font-bold text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!otpFilled}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-neutral-300"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Vérifier et se connecter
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
                          onClick={() => {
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
                          }}
                          className="font-semibold text-primary hover:underline"
                        >
                          Renvoyer le code
                        </button>
                      )}
                    </div>
                  </form>
                </>
              )}

              {step === "success" && (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-secondary">
                    Bienvenue {fullName.split(" ")[0]} !
                  </h2>
                  <p className="mt-2 text-sm text-neutral-600">
                    Votre compte a été créé et vous êtes maintenant connecté.
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
                    <Sparkles className="h-3.5 w-3.5" /> Redirection en cours...
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
