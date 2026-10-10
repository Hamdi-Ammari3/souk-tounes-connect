import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Store as StoreIcon,
  Globe,
  Phone,
  MessageCircle,
  Upload,
  X,
  Save,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useStoreSession, updateStoreSession, signOutStore } from "@/lib/store-session";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({
    meta: [
      {
            "title": "Paramètres — T-Shop Vendeur"
      },
      {
            "name": "description",
            "content": "Modifiez les informations et les coordonnées de votre boutique T-Shop."
      },
      {
            "property": "og:title",
            "content": "Paramètres — T-Shop Vendeur"
      },
      {
            "property": "og:description",
            "content": "Modifiez les informations et les coordonnées de votre boutique T-Shop."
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
  component: SettingsPage,
});

function SettingsPage() {
  const { session } = useStoreSession();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [hasWhatsapp, setHasWhatsapp] = useState(true);
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (session) {
      setName(session.name);
      setPhone(session.phone);
      setHasWhatsapp(session.hasWhatsapp);
      setDescription(session.description);
      setLogo(session.logo);
    }
  }, [session]);

  if (!session) return null;
  const domain = `${session.slug}.tunyshop.com`;
  const initial = (name.trim()[0] || "T").toUpperCase();

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setLogo(String(ev.target?.result || ""));
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSession({
      name: name.trim(),
      phone: phone.trim(),
      hasWhatsapp,
      description: description.trim(),
      logo,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDelete = () => {
    if (window.confirm("Voulez-vous vraiment fermer votre boutique ? Cette action est irréversible.")) {
      signOutStore();
      navigate({ to: "/" });
    }
  };

  return (
    <DashboardLayout
      title="Paramètres"
      subtitle="Gérez les informations publiques de votre boutique"
    >
      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Store identity */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-sm font-bold text-secondary">Identité de la boutique</h2>
            <p className="mb-5 text-xs text-neutral-500">
              Ces informations sont visibles par les acheteurs sur votre boutique.
            </p>

            {/* Logo */}
            <div className="mb-5">
              <label className="mb-1.5 block text-xs font-semibold text-secondary">Logo</label>
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-3xl font-black text-white ring-2 ring-neutral-200">
                  {logo ? (
                    <img src={logo} alt="Logo" className="h-full w-full object-cover" />
                  ) : (
                    <span>{initial}</span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-xs font-semibold text-secondary transition-colors hover:border-primary hover:text-primary">
                    <Upload className="h-3.5 w-3.5" />
                    {logo ? "Changer le logo" : "Téléverser un logo"}
                    <input type="file" accept="image/*" onChange={handleLogo} className="hidden" />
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
                </div>
              </div>
            </div>

            {/* Name */}
            <div className="mb-5">
              <label className="mb-1.5 block text-xs font-semibold text-secondary">
                Nom de la boutique
              </label>
              <div className="flex items-center rounded-lg border border-neutral-300 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <span className="flex h-11 w-11 items-center justify-center text-neutral-500">
                  <StoreIcon className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  className="h-11 flex-1 bg-transparent pr-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Domain (locked) */}
            <div className="mb-5">
              <label className="mb-1.5 block text-xs font-semibold text-secondary">
                Nom de domaine
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5">
                <Globe className="h-4 w-4 text-neutral-400" />
                <span className="flex-1 text-sm font-semibold text-secondary">{domain}</span>
                <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-semibold text-neutral-600">
                  Verrouillé
                </span>
              </div>
              <p className="mt-1 text-[11px] text-neutral-500">
                Contactez le support pour modifier votre nom de domaine.
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-secondary">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 160))}
                rows={3}
                placeholder="Décrivez votre boutique en une phrase"
                className="w-full resize-none rounded-lg border border-neutral-300 bg-white p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <p className="mt-1 text-right text-[11px] text-neutral-400">{description.length}/160</p>
            </div>
          </div>

          {/* Contact */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-sm font-bold text-secondary">Contact</h2>
            <p className="mb-5 text-xs text-neutral-500">
              Comment les acheteurs peuvent vous joindre.
            </p>

            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-semibold text-secondary">
                Numéro de téléphone
              </label>
              <div className="flex items-center rounded-lg border border-neutral-300 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <span className="flex h-11 items-center gap-2 border-r border-neutral-200 px-3 text-sm font-medium text-secondary">
                  🇹🇳 +216
                </span>
                <span className="flex h-11 w-9 items-center justify-center text-neutral-500">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={8}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 8))}
                  className="h-11 flex-1 bg-transparent pr-3 text-sm outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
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
                  Les acheteurs pourront vous contacter directement sur WhatsApp.
                </span>
              </span>
            </label>
          </div>

          {/* Danger zone */}
          <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6">
            <h2 className="mb-1 text-sm font-bold text-red-700">Zone de danger</h2>
            <p className="mb-4 text-xs text-red-700/80">
              Fermer votre boutique supprimera l'accès et déconnectera votre compte.
            </p>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Fermer ma boutique
            </button>
          </div>
        </div>

        {/* Sidebar summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-secondary">Résumé</h3>
            <div className="space-y-3 text-xs">
              <Row label="Boutique" value={name || "—"} />
              <Row label="Domaine" value={domain} />
              <Row label="Téléphone" value={phone ? `+216 ${phone}` : "—"} />
              <Row label="WhatsApp" value={hasWhatsapp ? "Activé" : "Désactivé"} />
              <Row
                label="Créée le"
                value={new Date(session.createdAt).toLocaleDateString("fr-FR")}
              />
              <Row label="Quota" value={`${session.quotaTotal - session.quotaUsed}/${session.quotaTotal}`} />
            </div>

            <button
              type="submit"
              className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {saved ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Enregistré
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Enregistrer les modifications
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-2.5 last:border-0 last:pb-0">
      <span className="text-neutral-500">{label}</span>
      <span className="truncate text-right font-semibold text-secondary">{value}</span>
    </div>
  );
}
