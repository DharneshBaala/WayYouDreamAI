import {
  DestinationsSection,
  FaqSection,
  FeaturesSection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
  SampleItinerariesSection,
  TestimonialsSection,
  WhyChooseSection,
} from '@/components/landing';

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <DestinationsSection />
      <HowItWorksSection />
      <FeaturesSection />
      <WhyChooseSection />
      <SampleItinerariesSection />
      <TestimonialsSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
