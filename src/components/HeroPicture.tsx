import { getImageProps } from "next/image";

const common = { fill: true, loading: "eager", alt: "" } as const;
const { props: portrait } = getImageProps({
  ...common,
  src: "/images/editorial/hero/analog-living-mobile.webp",
  sizes: "(max-aspect-ratio: 862/1824) 47.26svh, 100vw",
});
const { props: landscape } = getImageProps({
  ...common,
  src: "/images/editorial/hero/analog-living.webp",
  sizes: "(max-aspect-ratio: 16/9) 178svh, 100vw",
});

export function HeroPicture({ decorative = false }: { decorative?: boolean }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={portrait.srcSet} sizes={portrait.sizes} />
      <img {...landscape} fetchPriority={decorative ? "auto" : "high"}
        alt={decorative ? "" : "A sand-coloured portable radio on vintage records beside a burnt-orange stoneware mug in warm afternoon sunlight."} />
    </picture>
  );
}
