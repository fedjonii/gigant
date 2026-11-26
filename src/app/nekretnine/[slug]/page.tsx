import { Suspense } from "react";
import type { Metadata } from "next";
import PropertyDetailClient from "./PropertyDetailClient";
import { getPropertyBySlug } from "@/lib/properties";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPropertyBySlug(slug);
  if (!item) return { title: "Nekretnina | Gigant nekretnine" };
  const title = String(item.title);
  const description = String(item.excerpt || item.description || "Nekretnina u ponudi Gigant nekretnina, Sarajevo.").slice(0, 180);
  const image = typeof item.image_url === "string" ? item.image_url : undefined;
  return { title: `${title} | Gigant nekretnine`, description, openGraph: { title, description, type: "website", images: image ? [{ url: image }] : undefined }, twitter: { card: image ? "summary_large_image" : "summary", title, description } };
}

export default function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="detail-page" aria-live="polite">Učitavanje oglasa…</main>}><PropertyRoute params={params} /></Suspense>;
}

async function PropertyRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PropertyDetailClient slug={slug} />;
}
