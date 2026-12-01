import { BookingProvider } from "@/components/royal-stitch/booking-provider";
import { Header } from "@/components/royal-stitch/header";
import { Hero } from "@/components/royal-stitch/hero";
import { About } from "@/components/royal-stitch/about";
import { Services } from "@/components/royal-stitch/services";
import { WhyUs } from "@/components/royal-stitch/why-us";
import { Gallery } from "@/components/royal-stitch/gallery";
import { Reviews } from "@/components/royal-stitch/reviews";
import { Visit } from "@/components/royal-stitch/visit";
import { Contact } from "@/components/royal-stitch/contact";
import { Footer } from "@/components/royal-stitch/footer";

export default function Home() {
  return (
    <BookingProvider>
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <WhyUs />
        <Gallery />
        <Reviews />
        <Visit />
        <Contact />
      </main>
      <Footer />
    </BookingProvider>
  );
}
