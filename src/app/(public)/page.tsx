import { CategoryShowcase, PartnerStores } from "@/components/home/CatalogSections";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HowItWorks, JoinCta, WhyChoose } from "@/components/home/InfoSections";
import { FeaturedProducts, SpecialOffers } from "@/components/home/ProductRails";

/**
 * Home page: hero slider, dynamic featured products and special offers, Why Choose
 * GreenBasket, and additional sections (shop by category, how it works, partner stores).
 */
export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <FeaturedProducts />
      <CategoryShowcase />
      <SpecialOffers />
      <WhyChoose />
      <HowItWorks />
      <PartnerStores />
      <JoinCta />
    </>
  );
}
