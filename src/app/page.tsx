import Hero from "@/components/home/Hero";
import Stats from "@/components/home/Stats";
import FeaturedProject from "@/components/home/FeaturedProject";
import About from "@/components/home/About";
import Skills from "@/components/home/Skills";
import Education from "@/components/home/Education";
import Experience from "@/components/home/Experience";
import SectionContainer from "@/components/ui/SectionContainer";
import { PixelBanner } from "@/components/ui/PixelBanner";

export default function HomePage() {
  return (
    <main className="w-full space-y-10 md:space-y-24 py-6 md:py-12">
      <Hero />

      <SectionContainer>
        <FeaturedProject />
      </SectionContainer>

      <SectionContainer>
        <About />
      </SectionContainer>

      <SectionContainer>
        <Stats />
      </SectionContainer>

      <SectionContainer>
        <Experience />
      </SectionContainer>

      <SectionContainer>
        <Education />
      </SectionContainer>

      <PixelBanner
        src="/WebP/1.webp"
        alt="Animated skills showcase"
        objectPosition="50% 68%"
      />

      <SectionContainer>
        <Skills />
      </SectionContainer>
    </main>
  );
}
