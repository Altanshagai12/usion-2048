import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:5173";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  const socialImage = new URL("/og.png", base).toString();

  return {
    metadataBase: base,
    title: "2048",
    description:
      "Join the numbers and get to the 2048 tile. A faithful, responsive version of the classic puzzle game.",
    openGraph: {
      title: "2048",
      description: "Join the numbers and get to the 2048 tile!",
      type: "website",
      images: [{ url: socialImage, width: 1747, height: 909, alt: "2048" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "2048",
      description: "Join the numbers and get to the 2048 tile!",
      images: [socialImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
