import type { Metadata } from "next";
import Image from "next/image";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { ContactForm } from "@/components/contact/ContactForm";
import { CONTACT_FAQ } from "@/components/contact/contactContent";
import "@/components/contact/ContactPage.css";

export const metadata: Metadata = {
  title: "Contact | UOWD Tech Club",
  description: "Get in touch with UOWD Tech Club: joining, partnerships, sponsorships and event ideas.",
};

const HERO_ALT = "UOWD students gathered around a table on campus at dusk, laughing over a phone, laptops and app sketches.";

export default function ContactPage() {
  return (
    <main className="utc-contact">
      <InteractiveGrid />

      <section className="utc-contact-hero" aria-labelledby="utc-contact-heading">
        {/* The community photo with more of the scene above it, so it can sit
            behind the navbar. Light theme: a cobalt duotone. Dark theme: the
            night grade, lazy so the light theme never fetches it. */}
        <Image
          className="utc-contact-photo theme-light-only"
          src="/images/contact/utc-contact-banner.webp"
          alt={HERO_ALT}
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
        />
        <Image
          className="utc-contact-photo theme-dark-only"
          src="/images/contact/utc-contact-banner-dark.webp"
          alt={HERO_ALT}
          fill
          sizes="100vw"
        />
        <div className="utc-contact-container utc-contact-hero-copy">
          <p className="utc-contact-eyebrow">{"// Contact"}</p>
          <h1 id="utc-contact-heading" className="utc-contact-title">
            Come build
            <br />
            with us<span className="hero-underscore" aria-hidden="true" />
          </h1>
        </div>
      </section>

      <section className="utc-contact-body">
        <div className="utc-contact-container utc-contact-layout">
          <div className="utc-contact-card">
            <h2 className="sr-only">Send us a message</h2>
            <ContactForm />
          </div>

          <div className="utc-contact-faq">
            <h2 className="utc-contact-faq-title">Quick answers</h2>
            <div className="utc-contact-faq-list">
              {CONTACT_FAQ.map((item, index) => (
                <details key={item.question} className="utc-contact-faq-item" open={index === 0}>
                  <summary>
                    <span>{item.question}</span>
                    <span className="utc-contact-faq-icon" aria-hidden="true" />
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
