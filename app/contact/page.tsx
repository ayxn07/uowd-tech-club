import type { Metadata } from "next";
import { EmptyPage } from "@/components/site/EmptyPage";

export const metadata: Metadata = {
  title: "Contact | UOWD Tech Club",
  description: "Get in touch with UOWD Tech Club.",
};

// A placeholder until the Contact page is designed.
export default function ContactPage() {
  return <EmptyPage title="Contact" />;
}
