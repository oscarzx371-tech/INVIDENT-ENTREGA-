import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Invident — Navegación por voz",
  description:
    "Asistente de navegación peatonal por voz para personas invidentes.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Invident",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

// Sin maximumScale/userScalable: el zoom del navegador debe permanecer
// habilitado para usuarios con baja visión.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B1220",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
