import { type StaticImageData } from 'next/image';

/** The same artwork twice: a small file for phones and the full-size one for everything else. */
export interface BannerImages {
  small: StaticImageData;
  large: StaticImageData;
}

/**
 * The hero artwork of a list page, and its largest contentful paint. It is a plain `img` on
 * purpose: with `images.unoptimized` (a static export has no image server) `next/image` leaves out
 * `srcset`, and a phone would download the full-size file for a slot about 350px wide.
 *
 * `sizes` is the width of the slot: the viewport minus the page padding, up to 1000px.
 */
export function Banner({ small, large }: BannerImages) {
  return (
    <div className="w-full px-4">
      <div className="mx-auto max-w-[1000px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- `srcset`, see above. */}
        <img
          src={large.src}
          srcSet={`${small.src} ${small.width}w, ${large.src} ${large.width}w`}
          sizes="(max-width: 1064px) calc(100vw - 4rem), 1000px"
          width={large.width}
          height={large.height}
          alt="Rick and Morty artwork"
          className="block max-h-[700px] w-full rounded-xl object-cover"
          fetchPriority="high"
          decoding="async"
        />
      </div>
    </div>
  );
}
