import { useEffect } from "react";
import { useLocation } from "react-router";

const DEFAULT_TITLE = "Noir Oudh | Dubai Luxury Perfume House";
const DEFAULT_DESCRIPTION = "Premium oud, luxury perfumes, and cinematic fragrance storytelling from Noir Oudh.";

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    if (value) {
      element.setAttribute(key, value);
    }
  });
}

function upsertLink(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("link");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    if (value) {
      element.setAttribute(key, value);
    }
  });
}

function getBaseUrl() {
  return import.meta.env.VITE_SITE_URL || window.location.origin;
}

function toAbsoluteUrl(value = "") {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value, getBaseUrl()).toString();
}

export function Seo({ title, description, image = "/favicon.svg", canonicalPath = "", type = "website", jsonLd = null }) {
  const location = useLocation();

  useEffect(() => {
    const nextTitle = title ? `${title} | Noir Oudh` : DEFAULT_TITLE;
    const nextDescription = description || DEFAULT_DESCRIPTION;
    const canonicalUrl = canonicalPath
      ? toAbsoluteUrl(canonicalPath)
      : `${getBaseUrl()}${location.pathname}${location.search}`;
    const imageUrl = toAbsoluteUrl(image);

    document.title = nextTitle;
    upsertMeta('meta[name="description"]', { name: "description", content: nextDescription });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: nextTitle });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: nextDescription });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: imageUrl });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: nextTitle });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: nextDescription });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: imageUrl });
    upsertLink('link[rel="canonical"]', { rel: "canonical", href: canonicalUrl });

    const schemaId = "seo-json-ld";
    document.getElementById(schemaId)?.remove();

    if (jsonLd) {
      const script = document.createElement("script");
      script.id = schemaId;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      document.getElementById(schemaId)?.remove();
    };
  }, [canonicalPath, description, image, jsonLd, location.pathname, location.search, title, type]);

  return null;
}

export function buildProductJsonLd(product, price, availability) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: (product.gallery?.length ? product.gallery : [product.image]).filter(Boolean).map((item) => toAbsoluteUrl(item)),
    description: product.seoDescription || product.shortDescription || product.description,
    sku: product.sku || undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    category: product.category || undefined,
    aggregateRating: product.reviewsCount
      ? {
          "@type": "AggregateRating",
          ratingValue: Number(product.rating || 0),
          reviewCount: Number(product.reviewsCount || 0),
        }
      : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: Number(price || 0),
      availability,
      url: `${getBaseUrl()}/perfume/${product.slug}`,
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}
