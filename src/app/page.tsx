import Header from "@/components/layout/header";
import HeroSection from "@/components/sections/hero";
import FeaturesSection from "@/components/sections/features";
import CardsSection from "@/components/sections/cards-section";
import CtaSection from "@/components/sections/cta";
import Footer from "@/components/layout/footer";
import ChatSection from "@/components/sections/chat-section";
import StatsSection from "@/components/sections/stats";
import NotificationsSection from "@/components/sections/notifications";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <StatsSection />
        <CardsSection />
        <NotificationsSection />
        <ChatSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
