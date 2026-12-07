import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** How wide the image is shown at each screen size, so phones download a small copy. */
  sizes?: string;
  /** Fill the parent element (which must be positioned). Otherwise width and height give the shape. */
  fill?: boolean;
  width?: number;
  height?: number;
  /** Load straight away instead of when scrolled near (use for the first image on screen). */
  eager?: boolean;
  onError?: () => void;
};

/**
 * Images from /public go through Next.js image optimisation (resized, WebP/AVIF, lazy-loaded).
 * Links to other sites (e.g. a Google Drive thumbnail) stay a plain <img>, since the optimiser
 * only accepts hosts listed in next.config.
 */
export default function SiteImage({ src, alt, className, sizes, fill, width, height, eager, onError }: Props) {
  const local = src.startsWith("/") && !src.startsWith("//");
  if (local) {
    return (
      <Image
        src={src}
        alt={alt}
        className={className}
        sizes={sizes}
        {...(fill ? { fill: true } : { width, height })}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        onError={onError}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={fill ? `absolute inset-0 h-full w-full ${className ?? ""}` : className}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={onError}
    />
  );
}
