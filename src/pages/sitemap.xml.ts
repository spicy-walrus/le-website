import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

const PAGES = ["/", "/qa/", "/existence/", "/tirades/", "/about/"];

export const GET: APIRoute = async ({ site }) => {
  const paths = [...PAGES, ...(await getCollection("blog")).map((p) => `/blog/${p.id}/`)];
  const urls = paths.map((p) => `<url><loc>${new URL(p, site)}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { "Content-Type": "application/xml" } });
};
