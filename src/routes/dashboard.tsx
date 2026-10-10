import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Espace vendeur — T-Shop" },
    { name: "description", content: "Gérez votre boutique, vos produits et vos commandes sur T-Shop." },
    { property: "og:title", content: "Espace vendeur — T-Shop" },
    { property: "og:description", content: "Gérez votre boutique, vos produits et vos commandes sur T-Shop." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DashboardLayoutRoute,
});

function DashboardLayoutRoute() {
  return <Outlet />;
}
