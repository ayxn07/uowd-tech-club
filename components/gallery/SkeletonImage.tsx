"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type LoadState = "loading" | "loaded" | "failed";

// A `fill` image with a cobalt shimmer behind it while it loads. The shimmer
// fades out once the photo is in, and stops if it never arrives.
export function SkeletonImage({ alt, onLoad, onError, ...props }: ImageProps) {
  const [state, setState] = useState<LoadState>("loading");

  return (
    <>
      <span className="utc-skeleton" data-state={state} aria-hidden="true" />
      <Image
        {...props}
        alt={alt}
        onLoad={(event) => {
          setState("loaded");
          onLoad?.(event);
        }}
        onError={(event) => {
          setState("failed");
          onError?.(event);
        }}
      />
    </>
  );
}
