import Image from "next/image";
import type { ComponentProps } from "react";

const variants = {
  "velmora-phone": { widths: [320, 560], originalWidth: 1080 },
  "randevupro-phone": { widths: [320, 560], originalWidth: 780 },
  "randevupro-home": { widths: [384, 768, 1536], originalWidth: 1901 },
} as const;

type Props = Omit<ComponentProps<typeof Image>, "src" | "sizes" | "unoptimized"> & {
  src: string;
  rendition?: keyof typeof variants;
  sizes?: string;
};

export function ScreenshotImage({ rendition, sizes, src, alt, ...props }: Props) {
  const original = <Image {...props} src={src} alt={alt} unoptimized />;
  if (!rendition) return original;

  // Use pre-sized lossless copies for the larger photo-heavy screenshots.
  const { widths, originalWidth } = variants[rendition];
  const base = src.slice(0, -4);
  const srcSet = [...widths.map((width) => `${base}-${width}.webp ${width}w`), `${src} ${originalWidth}w`].join(", ");

  return <picture><source srcSet={srcSet} sizes={sizes} />{original}</picture>;
}
