import { About } from "@/components/about/About";
import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/site/Footer";
import { UpNext } from "@/components/up-next/UpNext";
import { JsonLd, SITE_GRAPH } from "@/lib/JsonLd";

export default function Home() {
  return (
    <>
      <JsonLd data={SITE_GRAPH} />
      <Hero />
      <About />
      <UpNext />
      <Footer />
    </>
  );
}
