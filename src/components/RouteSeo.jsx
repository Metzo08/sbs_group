import { useEffect } from 'react';
import { useRouter } from '../context/RouterContext';
import { DEFAULT_OG_IMAGE, getSeoForPath } from '../seo/seoConfig';

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function RouteSeo() {
  const { path } = useRouter();

  useEffect(() => {
    const seo = getSeoForPath(path);

    document.title = seo.title;

    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'keywords', seo.keywords);
    upsertMeta('name', 'robots', seo.robots || 'index, follow');

    upsertLink('canonical', seo.canonical);

    // OpenGraph
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:locale', 'fr_SN');
    upsertMeta('property', 'og:site_name', 'SB-S GROUP (Stein Bauer Sénégal Group)');
    upsertMeta('property', 'og:url', seo.canonical);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:image', DEFAULT_OG_IMAGE);

    // Twitter Cards
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', DEFAULT_OG_IMAGE);

    // JSON-LD dynamique par route
    const existing = document.getElementById('sbs-route-jsonld');
    if (existing) existing.remove();

    if (Array.isArray(seo.jsonLd) && seo.jsonLd.length > 0) {
      const script = document.createElement('script');
      script.id = 'sbs-route-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(
        seo.jsonLd.length === 1 ? seo.jsonLd[0] : { '@context': 'https://schema.org', '@graph': seo.jsonLd }
      );
      document.head.appendChild(script);
    }
  }, [path]);

  return null;
}
