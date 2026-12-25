// Purchasing options such as lengths and sizes can share one finish directory.
export function gallery(slug: string, finishSlug: string) {
  const directory = `/images/products/${slug}/${finishSlug}`;
  return {
    main: `${directory}/main.webp`,
    detail: `${directory}/detail.webp`,
    lifestyle: `${directory}/lifestyle.webp`,
  };
}
