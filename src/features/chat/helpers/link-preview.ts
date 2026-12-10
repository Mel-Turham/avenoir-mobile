import { useEffect, useState } from "react";

import type { LinkPreview } from "../types";
import { hostname } from "./format";

const cache = new Map<string, LinkPreview | null>();

function decode(text: string) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "’")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function meta(html: string, property: string) {
  const pattern = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]*content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${property}["']`,
    "i",
  );
  const match = html.match(pattern);
  return match ? decode(match[1] ?? match[2]) : undefined;
}

function absolute(src: string | undefined, base: string) {
  if (!src) return undefined;
  try {
    return new URL(
      src,
      base.startsWith("http") ? base : `https://${base}`,
    ).toString();
  } catch {
    return undefined;
  }
}

export function useLinkPreview(url: string | undefined) {
  const [preview, setPreview] = useState<LinkPreview | null>(null);

  useEffect(() => {
    if (!url) {
      setPreview(null);
      return;
    }
    const known = cache.get(url);
    if (known !== undefined) {
      setPreview(known);
      return;
    }
    const fallback: LinkPreview = {
      siteName: hostname(url),
      title: hostname(url),
    };
    setPreview(fallback);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(url.startsWith("http") ? url : `https://${url}`, {
        signal: controller.signal,
      })
        .then((response) => response.text())
        .then((html) => {
          const title =
            meta(html, "og:title") ??
            decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "");
          const next: LinkPreview = {
            siteName: meta(html, "og:site_name") ?? hostname(url),
            title: title || hostname(url),
            description:
              meta(html, "og:description") ?? meta(html, "description"),
            image: absolute(
              meta(html, "og:image") ??
                meta(html, "og:image:url") ??
                meta(html, "twitter:image"),
              url,
            ),
          };
          cache.set(url, next);
          setPreview(next);
        })
        .catch(() => {
          cache.set(url, fallback);
        });
    }, 450);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url]);

  return preview;
}
