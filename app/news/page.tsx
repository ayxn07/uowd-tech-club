import type { Metadata } from "next";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { MoreStories } from "@/components/news/MoreStories";
import { NewsHero } from "@/components/news/NewsHero";
import "@/components/news/News.css";

export const metadata: Metadata = {
  title: "News | UOWD Tech Club",
  description: "Stories, recaps and announcements from UOWD Tech Club.",
};

export default function NewsPage() {
  return (
    <main className="utc-news-page">
      <InteractiveGrid />
      <div className="utc-news-container">
        <NewsHero />
        <MoreStories />
      </div>
    </main>
  );
}
