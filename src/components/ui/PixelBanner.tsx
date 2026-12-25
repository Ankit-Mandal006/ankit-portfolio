interface PixelBannerProps {
  src: string;
  alt: string;
  objectPosition?: string;
  className?: string;
  flushTop?: boolean;
}

export function PixelBanner({
  src,
  alt,
  objectPosition = "50% 68%",
  className = "",
  flushTop = false,
}: PixelBannerProps) {
  return (
    <section
      aria-label={alt}
      className={`relative w-full md:left-1/2 md:right-1/2 md:-mx-[50vw] md:w-screen ${className}`}
    >
      {!flushTop && (
        <div className="pointer-events-none absolute -top-10 inset-x-0 h-10 bg-gradient-to-b from-transparent to-[#141122]/80" />
      )}

      <div
        className={`relative mx-auto w-full bg-[#120f1d] shadow-[0_10px_0_0_#0b0914,inset_0_2px_0_0_#f7c873]/40 ${
          flushTop
            ? "border-b-2 border-[#e89d6c]/80"
            : "border-y-2 border-[#e89d6c]/80"
        }`}
      >
        {/* Stepped pixel corner brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 flex"
        >
          <span className="h-2.5 w-2.5 bg-[#f7c873]" />
          <span className="h-1.5 w-4 bg-[#e89d6c]" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 z-20 flex"
        >
          <span className="h-1.5 w-4 bg-[#e89d6c]" />
          <span className="h-2.5 w-2.5 bg-[#f7c873]" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-20 flex items-end"
        >
          <span className="h-2.5 w-2.5 bg-[#f7c873]" />
          <span className="h-1.5 w-4 bg-[#e89d6c]" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-20 flex items-end"
        >
          <span className="h-1.5 w-4 bg-[#e89d6c]" />
          <span className="h-2.5 w-2.5 bg-[#f7c873]" />
        </div>

        <div className="relative aspect-[21/9] max-h-[440px] w-full overflow-hidden">
          <img
            src={src}
            alt={alt}
            className="block h-full w-full object-cover"
            style={{
              objectPosition,
              imageRendering: "pixelated",
            }}
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      {!flushTop && (
        <div className="pointer-events-none absolute -bottom-10 inset-x-0 h-10 bg-gradient-to-t from-transparent to-[#141122]/80" />
      )}
    </section>
  );
}
