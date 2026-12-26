import { notFound } from "next/navigation";
import { categories, categoryHref } from "../../../catalogue/categories";
import { Footer } from "../../../components/footer/Footer";
import { items } from "../items";
import { descriptions } from "./copy";
import { CatalogueLink } from "../../../components/CatalogueLink";
import { Details } from "./Details";
import s from "./details.module.css";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function record(params: Props["params"]) {
  const { slug } = await params;
  const product = items.find(item => item.id === slug);
  if (!product) notFound();
  return { product, description: descriptions[product.id] };
}

export async function generateMetadata({ params }: Props) {
  const { product, description } = await record(params);
  return { title: product.name, description };
}

export default async function Page({ params, searchParams }: Props) {
  const { product, description } = await record(params);
  const category = categories.find(c => c.slug === product.category)!;
  // Render the URL-selected finish in the initial document.
  await searchParams;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name, description, category: category.label,
    offers: product.variants.map(v => ({
      "@type": "Offer", sku: v.sku, name: product.name + " — " + v.value,
      price: v.priceCents / 100, priceCurrency: "EUR",
    })),
  };
  return <>
    <main id="home" className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <CatalogueLink data-arrow="left" className={s.back} data-enter returnToOrigin href={categoryHref(category.slug)}>
        <span data-frame><svg aria-hidden width="20" height="16" viewBox="0 0 20 16" stroke="currentColor" fill="none">
          <path d="M8 1 1 8l7 7M1 8h19" />
        </svg><span data-underline>{category.label}</span></span>
      </CatalogueLink>
      <Details key={product.id} product={product} description={description} />
    </main>
    <Footer />
  </>;
}
