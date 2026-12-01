"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { GalleryLightbox, type LightboxSet } from "./GalleryLightbox";
import {
  GALLERY_FILTERS,
  GALLERY_ITEMS,
  GALLERY_ROWS,
  HACKATHON_FOLDERS,
  WORKSHOP_FOLDERS,
  type GalleryFilter,
  type GalleryFolder,
  type GalleryItem,
  type GalleryPhoto,
} from "./galleryContent";

type Row = { tiles: { item: GalleryItem; share: number }[] };

const FOLDERS_PER_ROW = 3;

// `--all` is rows of loose photos mixed with folders; `--workshops` and
// `--hackathons` are a folder per event, three to a row.
function rowsFor(filter: GalleryFilter): Row[] {
  if (filter === "all") {
    return GALLERY_ROWS.map((row) => ({
      tiles: row.map(({ id, share }) => ({ item: GALLERY_ITEMS[id], share })),
    }));
  }
  const folders = filter === "workshops" ? WORKSHOP_FOLDERS : HACKATHON_FOLDERS;
  const rows: Row[] = [];
  for (let i = 0; i < folders.length; i += FOLDERS_PER_ROW) {
    rows.push({
      tiles: folders.slice(i, i + FOLDERS_PER_ROW).map((item) => ({ item, share: 1 / FOLDERS_PER_ROW })),
    });
  }
  return rows;
}

// The Gallery page: a heading, terminal-flag filters, and one grid of loose
// photos and event folders. A photo opens with the other loose photos to step
// through; a folder opens with its own set.
export function Gallery() {
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [open, setOpen] = useState<LightboxSet | null>(null);
  // From the first open until the window has finished closing.
  const [opened, setOpened] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const rows = useMemo(() => rowsFor(filter), [filter]);

  // The loose photos showing, in grid order: the set a single photo opens in.
  const loosePhotos = useMemo(
    () =>
      rows.flatMap((row) =>
        row.tiles.flatMap(({ item }) => (item.kind === "photo" ? [item.photo] : [])),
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

      <div className="utc-gallery-grid" data-filter={filter}>
        {rows.map((row, rowIndex) => (
          <div key={`${filter}-${rowIndex}`} className="utc-gallery-row">
            {row.tiles.map(({ item, share }) => {
              const style = { "--share": share, "--i": order++ } as CSSProperties;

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
                    <span className="utc-gallery-folder-back" aria-hidden="true" />
                    {/* The first three photos, tucked in the folder. They
                        slide up a little on hover. */}
                    <span className="utc-gallery-folder-papers" aria-hidden="true">
                      {item.photos.slice(0, 3).map((photo, index) => (
                        <span key={photo.file} className="utc-gallery-folder-paper" data-paper={index}>
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            sizes="(max-width: 900px) 70vw, 20vw"
                            style={{ objectPosition: photo.position }}
                          />
                        </span>
                      ))}
                    </span>
                    <span className="utc-gallery-folder-front">
                      <span className="utc-gallery-folder-title">{item.title}</span>
                      <span className="utc-gallery-folder-button" aria-hidden="true">
                        Open folder
                      </span>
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
                    sizes="(max-width: 700px) 92vw, 44vw"
                    loading="eager"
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
