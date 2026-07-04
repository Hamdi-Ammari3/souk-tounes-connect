import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { HeroSlider } from "@/components/HeroSlider";
import { SellerCTA } from "@/components/SellerCTA";
import { CategoryGrid } from "@/components/CategoryGrid";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header isLoggedIn={false} />
      <main>
        <HeroSlider />
        <SellerCTA />
        <CategoryGrid />
      </main>
      <Footer />
    </div>
  );
}
