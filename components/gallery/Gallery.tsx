"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { GalleryLightbox, type LightboxSet } from "./GalleryLightbox";
import {
  GALLERY_FILTERS,
  GALLERY_ITEMS,
  GALLERY_ROWS,
  matchesFilter,
  type GalleryFilter,
  type GalleryFolder,
  type GalleryPhoto,
} from "./galleryContent";

// The Gallery page: a heading, terminal-flag filters, and one grid of loose
// photos and event folders. A photo opens with the other loose photos to step
// through; a folder opens with its own set.
export function Gallery() {
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [open, setOpen] = useState<LightboxSet | null>(null);
  // From the first open until the window has finished closing.
  const [opened, setOpened] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const rows = useMemo(
    () =>
      GALLERY_ROWS.map((row) => ({
        ...row,
        tiles: row.tiles.filter((tile) => matchesFilter(GALLERY_ITEMS[tile.id], filter)),
      })).filter((row) => row.tiles.length > 0),
    [filter],
  );

  // The loose photos showing, in grid order: the set a single photo opens in.
  const loosePhotos = useMemo(
    () =>
      rows.flatMap((row) =>
        row.tiles.flatMap((tile) => {
          const item = GALLERY_ITEMS[tile.id];
          return item.kind === "photo" ? [item.photo] : [];
        }),
      ),
    [rows],
  );

  const openPhoto = (photo: GalleryPhoto, button: HTMLElement) => {
    opener.current = button;
    setOpened(true);
    setOpen({ photos: loosePhotos, start: loosePhotos.indexOf(photo), path: "~/gallery/" });
  };

  const openFolder = (folder: GalleryFolder, button: HTMLElement) => {
    opener.current = button;
    setOpened(true);
    setOpen({ photos: folder.photos, start: 0, path: `~/gallery/${folder.slug}/`, title: folder.title });
  };

  let order = 0;

  return (
    <section className="utc-gallery" aria-labelledby="utc-gallery-title">
      <header className="utc-gallery-heading">
        <p className="utc-gallery-eyebrow">&gt;_ UTC // ~/gallery</p>
        <h1 id="utc-gallery-title">
          Gallery<span className="hero-underscore" aria-hidden="true" />
        </h1>
        <div className="utc-gallery-filters" role="group" aria-label="Filter the gallery">
          {GALLERY_FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              className="utc-gallery-filter"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              --{name}
            </button>
          ))}
        </div>
      </header>

      <div className="utc-gallery-grid">
        {rows.map((row) => (
          <div key={row.size} className="utc-gallery-row" data-size={row.size}>
            {row.tiles.map((tile) => {
              const item = GALLERY_ITEMS[tile.id];
              const style = { "--share": tile.share, "--i": order++ } as CSSProperties;

              if (item.kind === "folder") {
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="utc-gallery-tile utc-gallery-folder"
                    style={style}
                    aria-haspopup="dialog"
                    aria-label={`Open the ${item.title} folder, ${item.photos.length} photos`}
                    onClick={(event) => openFolder(item, event.currentTarget)}
                  >
                    <span className="utc-gallery-folder-preview" aria-hidden="true">
                      {item.photos.slice(0, 4).map((photo) => (
                        <span key={photo.file}>
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            sizes="(max-width: 700px) 45vw, (max-width: 1100px) 22vw, 12vw"
                            style={{ objectPosition: photo.position }}
                          />
                        </span>
                      ))}
                    </span>
                    <span className="utc-gallery-folder-title">{item.title}</span>
                    <span className="utc-gallery-folder-meta">
                      {item.slug}/ <span aria-hidden="true">{"//"}</span> {item.photos.length} FILES
                    </span>
                    <span className="utc-gallery-folder-button" aria-hidden="true">
                      Open folder -&gt;
                    </span>
                  </button>
                );
              }

              const { photo } = item;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="utc-gallery-tile utc-gallery-photo"
                  style={style}
                  aria-haspopup="dialog"
                  aria-label={`Open ${photo.file}: ${photo.alt}`}
                  onClick={(event) => openPhoto(photo, event.currentTarget)}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={row.size === "tall" ? "(max-width: 700px) 92vw, 44vw" : "(max-width: 700px) 92vw, 40vw"}
                    loading={row.size === "tall" ? "eager" : undefined}
                    style={{ objectPosition: photo.position }}
                  />
                  <span className="utc-gallery-file">{photo.file}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {opened && (
        <GalleryLightbox
          set={open}
          onClose={() => setOpen(null)}
          onClosed={() => {
            setOpened(false);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </section>
  );
}
