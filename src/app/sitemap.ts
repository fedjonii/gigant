import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/nekretnine", "/naselja", "/agenti", "/usluge", "/o-nama", "/blog", "/press", "/pridruzi-se", "/kontakt"].map((path) => ({ url: `${base}${path}` }));
}
