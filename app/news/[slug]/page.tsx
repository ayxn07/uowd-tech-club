import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { EventArrow } from "@/components/events/EventCard";
import { HideNavbar } from "@/components/news/HideNavbar";
import { StoryLines } from "@/components/news/StoryLines";
import { StoryToc } from "@/components/news/StoryToc";
import { MORE_STORIES, formatNewsDate, storyHref } from "@/components/news/newsContent";
import { STORY_ARTICLES, type StoryBlock } from "@/components/news/storyArticles";
import "@/components/news/News.css";
import "@/components/news/NewsStory.css";

export function generateStaticParams() {
  return MORE_STORIES.map(({ slug }) => ({ slug }));
}

function findStory(slug: string) {
  const index = MORE_STORIES.findIndex((story) => story.slug === slug);
  const article = STORY_ARTICLES[slug];
  if (index === -1 || !article) notFound();
  return { index, story: MORE_STORIES[index], article };
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { story } = findStory(slug);
  return { title: `${story.title} | UOWD Tech Club`, description: story.summary };
}

// A story, newest first in MORE_STORIES, `offset` places on from this one.
// The list wraps, so every story has a previous, a next and three to read on.
const storyAt = (index: number, offset: number) =>
  MORE_STORIES[(index + offset + MORE_STORIES.length) % MORE_STORIES.length];

export default async function NewsStoryPage({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const { index, story, article } = findStory(slug);
  const file = `${story.slug}.md`;
  const previous = storyAt(index, -1);
  const next = storyAt(index, 1);
  const keepReading = [1, 2, 3].map((offset) => storyAt(index, offset));

  const renderBlock = (block: StoryBlock, group: string, key: number) => {
    if (block.kind === "photo") {
      return (
        <figure key={key} className="utc-readme-photo" data-ln="1" data-ln-group={group}>
          <Image
            src={story.photo.src}
            alt={story.photo.alt}
            fill
            sizes="(max-width: 900px) 90vw, 62vw"
            priority
            style={{ objectPosition: article.photoPosition ?? story.photo.position }}
          />
        </figure>
      );
    }
    if (block.kind === "code") {
      return (
        <pre key={key} className="utc-readme-code">
          <code data-ln="" data-ln-group={group}>
            {block.lines.map((line) => {
              const [command, ...rest] = line.split(" ");
              return (
                <span key={line} className="utc-readme-code-line">
                  <span className="utc-readme-code-command">{command}</span> {rest.join(" ")}
                </span>
              );
            })}
          </code>
        </pre>
      );
    }
    return (
      <p key={key} data-ln="" data-ln-group={group}>
        {block.text}
      </p>
    );
  };

  return (
    <main className="utc-news-page utc-readme-page">
      <InteractiveGrid />
      <HideNavbar />
      <div className="utc-news-container">
        {/* The navbar is hidden on a story; this button takes its place, back
            to the News page. */}
        <div className="utc-readme-top">
          <Link href="/news" className="utc-readme-back">
            <EventArrow back /> Back to news
          </Link>
          <nav className="utc-readme-crumbs" aria-label="Breadcrumb">
            <span aria-hidden="true">&gt;_</span>
            <ol>
              <li><Link href="/news">News</Link></li>
              <li>{article.folder}</li>
              <li aria-current="page">{file}</li>
            </ol>
          </nav>
        </div>

        <article className="utc-readme" aria-labelledby="utc-readme-title">
          <header className="utc-readme-bar">
            <p className="utc-readme-tab">{file}</p>
            <p className="utc-readme-meta">
              <time dateTime={story.date}>{formatNewsDate(story.date)}</time>{" "}
              <span aria-hidden="true">·</span> {story.readTime}
            </p>
          </header>

          <div className="utc-readme-body">
            <aside className="utc-readme-aside">
              <StoryToc sections={article.sections.map(({ id, title }) => ({ id, title }))} />
            </aside>

            <StoryLines>
              <h1 id="utc-readme-title" data-ln="" data-ln-group="title">
                {story.title}
                <span className="hero-underscore" aria-hidden="true" />
              </h1>
              <p className="utc-readme-intro" data-ln="" data-ln-group="intro">
                {article.intro}
              </p>
              {article.sections.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
                  <h2 id={`${section.id}-title`} data-ln="" data-ln-group={section.id}>
                    <span aria-hidden="true">##</span> {section.title}
                  </h2>
                  {section.blocks.map((block, key) => renderBlock(block, section.id, key))}
                </section>
              ))}
            </StoryLines>
          </div>

          <footer className="utc-readme-foot">
            <p>Written by {article.author}</p>
            <nav aria-label="Other stories">
              <Link href={storyHref(previous.slug)} aria-label={`Previous story: ${previous.title}`}>
                &lt;- Prev story
              </Link>
              <Link href={storyHref(next.slug)} aria-label={`Next story: ${next.title}`}>
                Next story -&gt;
              </Link>
            </nav>
          </footer>
        </article>

        <section className="utc-keep" aria-labelledby="utc-keep-title">
          <h2 id="utc-keep-title">
            Keep reading
            <span className="hero-underscore" aria-hidden="true" />
          </h2>
          <ul>
            {keepReading.map((item) => (
              <li key={item.slug} className="utc-keep-card">
                <div className="utc-keep-inner">
                  <p className="utc-keep-meta">
                    <time dateTime={item.date}>{formatNewsDate(item.date)}</time>{" "}
                    <span aria-hidden="true">/</span> {item.readTime}
                  </p>
                  <h3>
                    <Link href={storyHref(item.slug)} className="utc-keep-link">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="utc-keep-summary">{item.summary}</p>
                  <span className="utc-keep-read" aria-hidden="true">
                    Read story <EventArrow />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
