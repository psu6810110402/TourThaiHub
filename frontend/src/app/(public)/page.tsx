
import HeroSection from "@/components/features/home/Herosection";
import QuickSearch from "@/components/features/home/QuickSearch";
import FeaturedTours from "@/components/features/home/FeaturedTours";
import Promotions from "@/components/features/home/Promotions";
import RecommendedTours from "@/components/features/home/RecommendedTours";
import HighlightSection from "@/components/features/home/HighlightSection";
import AdditionalTrips from "@/components/features/home/AdditionalTrips";
import ServiceHighlights from "@/components/features/home/ServiceHighlights";
import RegionalTours from "@/components/features/home/RegionalTours";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <QuickSearch />
      <FeaturedTours />
      <RegionalTours />
      <Promotions />
      <RecommendedTours />
      <HighlightSection />
      <AdditionalTrips />
      <ServiceHighlights />
    </main>
  );
}