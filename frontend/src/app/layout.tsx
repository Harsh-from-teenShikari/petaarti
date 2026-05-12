import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "petaarti — AI-Powered Cafe Intelligence",
  description:
    "Layer-two Micro-SaaS for Petpooja POS. Auto-dietary guardian, AI food concierge, dynamic context menus, influencer vetting, and smart table management.",
  keywords: [
    "petaarti",
    "petpooja",
    "cafe management",
    "AI menu",
    "food tech",
    "restaurant SaaS",
  ],
  openGraph: {
    title: "petaarti — AI-Powered Cafe Intelligence",
    description:
      "Transform your Petpooja-powered cafe with AI-driven upselling, dietary protection, and hyper-personalized experiences.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
