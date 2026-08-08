import { useEffect, useState } from 'react';
import { brandLogoUrl, categoryColor, brandColor, isDarkColor } from '../../lib/brandLogos.js';
import { initials, title } from '../../lib/format.js';
import type { Category } from '../../lib/types.js';

/**
 * Cache of "original-colored" brand icon data URLs. We fetch the SVG from
 * the jsdelivr CDN (which serves the simple-icons package), tint it to the
 * brand's actual color, and inline it as a data URL. The cache makes repeat
 * renders instant.
 */
const dataUrlCache = new Map<string, string>();

function extractSlugFromUrl(url: string): string | null {
  const m = /\/icons\/([^/]+)\.svg/.exec(url);
  return m?.[1] || null;
}

export async function getBrandIconDataUrl(slug: string, color: string): Promise<string | null> {
  const key = `${slug}:${color}`;
  const cached = dataUrlCache.get(key);
  if (cached) return cached;
  try {
    const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`);
    if (!res.ok) return null;
    let svg = await res.text();

    // Some simpleicons SVGs declare a `fill` on <path>; strip them all and set
    // the colour uniformly on the root <svg> via fill + style so every child
    // path inherits it.
    svg = svg
      .replace(/\sfill="[^"]*"/gi, '')
      .replace(/<svg([^>]*)>/i, `<svg$1 fill="${color}" style="color: ${color}">`);

    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    dataUrlCache.set(key, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}

interface Props {
  name?: string;
  category?: Category | string;
  size?: number;
  dark?: boolean;
  rounded?: number;
  colored?: boolean;        // tint the SVG with the brand's real colour
  invert?: boolean;         // use white-on-color rendering (legacy)
}

export function BrandIcon({ name, category, size = 36, dark = false, rounded = 8, colored = false, invert = false }: Props) {
  const url = brandLogoUrl(name || '');
  const rawTint = colored ? brandColor(name || '') : categoryColor(category || 'other', { dark });
  const isDarkTint = dark && isDarkColor(rawTint);
  const tint = isDarkTint ? '#ffffff' : rawTint;
  const dimension = `${size}px`;

  if (url) {
    return <BrandImage url={url} name={name || ''} tint={tint} rawTint={rawTint} size={size} rounded={rounded} dimension={dimension} colored={colored} invert={invert} dark={dark} />;
  }
  return <FallbackChip tint={tint} size={size} rounded={rounded} dimension={dimension} text={initials(name || title((category as string) || 'other'))} coloredBg={colored} dark={dark} />;
}

function BrandImage({
  url, name, tint, rawTint, size, rounded, dimension, colored, invert, dark,
}: {
  url: string; name: string; tint: string; rawTint: string; size: number; rounded: number; dimension: string; colored: boolean; invert: boolean; dark: boolean;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (colored) {
      const slug = extractSlugFromUrl(url);
      if (!slug) { setFailed(true); return; }
      let cancelled = false;
      getBrandIconDataUrl(slug, tint).then(d => {
        if (cancelled) return;
        if (d) setDataUrl(d);
        else setFailed(true);
      });
      return () => { cancelled = true; };
    }
    return undefined;
  }, [colored, tint, url]);

  if (failed) {
    return <FallbackChip tint={tint} size={size} rounded={rounded} dimension={dimension} text={initials(name)} coloredBg={colored} dark={dark} />;
  }

  // Render
  if (colored) {
    if (!dataUrl) {
      return <FallbackChip tint={tint} size={size} rounded={rounded} dimension={dimension} text={initials(name)} coloredBg={colored} dark={dark} />;
    }
    const isDarkBrand = dark && isDarkColor(rawTint);
    return (
      <div
        className="iconbox"
        style={{
          width: dimension,
          height: dimension,
          borderRadius: rounded,
          background: isDarkBrand ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
        }}
        aria-hidden="true"
      >
        <img
          src={dataUrl}
          alt=""
          width={Math.round(size * 0.7)}
          height={Math.round(size * 0.7)}
          style={{ display: 'block', objectFit: 'contain' }}
          onError={() => setFailed(true)}
          loading="lazy"
        />
      </div>
    );
  }

  // Default (mono) rendering — white on tint for dark surfaces, dark on light bg
  return (
    <div
      className="iconbox"
      style={{
        width: dimension,
        height: dimension,
        borderRadius: rounded,
        background: dark ? 'rgba(255, 255, 255, 0.08)' : (invert ? tint : `${tint}26`),
        color: dark ? '#fff' : (invert ? '#fff' : tint),
      }}
      aria-hidden="true"
    >
      <img
        src={url}
        alt=""
        style={{
          width: Math.round(size * 0.55),
          height: Math.round(size * 0.55),
          filter: dark || invert ? 'brightness(0) invert(1)' : undefined,
        }}
        onError={() => setFailed(true)}
        loading="lazy"
      />
    </div>
  );
}

function FallbackChip({ tint, size, rounded, dimension, text, coloredBg, dark = false }: { tint: string; size: number; rounded: number; dimension: string; text: string; coloredBg: boolean; dark?: boolean }) {
  const isDarkTint = dark && isDarkColor(tint);
  return (
    <div
      className="iconbox"
      style={{
        width: dimension,
        height: dimension,
        borderRadius: rounded,
        background: isDarkTint ? 'rgba(255, 255, 255, 0.12)' : (coloredBg ? tint : `${tint}26`),
        color: isDarkTint ? '#ffffff' : (coloredBg ? '#fff' : tint),
      }}
      aria-hidden="true"
    >
      <span className="iconbox-fallback" style={{ fontSize: Math.max(10, Math.round(size * 0.32)) }}>{text}</span>
    </div>
  );
}

export function BrandLogo({ name, size = 18, colored = false }: { name: string; size?: number; colored?: boolean }) {
  const url = brandLogoUrl(name);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!colored || !url) return;
    const slug = extractSlugFromUrl(url);
    if (!slug) return;
    let cancelled = false;
    getBrandIconDataUrl(slug, brandColor(name)).then(d => { if (!cancelled) setDataUrl(d); });
    return () => { cancelled = true; };
  }, [name, colored, url]);
  const src = colored ? dataUrl : url;
  if (!src) return null;
  return <img src={src} alt={name} width={size} height={size} style={{ objectFit: 'contain' }} />;
}
