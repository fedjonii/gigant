import type { Metadata } from "next";
import { Hanken_Grotesk, Young_Serif } from "next/font/google";
import "./globals.css";

const display = Young_Serif({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-gh-display", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-gh-body", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: "Gigant nekretnine | Prostor za život",
	description: "Pronađite dom, poslovni prostor ili investiciju uz Gigant nekretnine.",
	openGraph: { title: "Gigant nekretnine | Prostor za život", description: "Stanovi, kuće i poslovni prostori u Sarajevu i okolini.", locale: "bs_BA", type: "website", siteName: "Gigant nekretnine", images: [{ url: "/images/gigant-hero-living.jpg", width: 2048, height: 1152 }] },
	twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bs" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
