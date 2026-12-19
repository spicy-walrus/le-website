import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { newestFirst } from "../lib/posts";

export const GET: APIRoute = async (context) =>
  rss({
    title: "le website",
    description: "A tester's blog: QA, Existence and Titillating tirades.",
    site: context.site!,
    items: newestFirst(await getCollection("blog")).map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/blog/${p.id}/`,
    })),
  });
