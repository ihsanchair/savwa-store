import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Savwa Store | Kue Semprong & Camilan Jabodetabek",
  description:
    "Kue semprong, hampers, dan camilan pilihan. Pesan mudah lewat WhatsApp, pengiriman Jabodetabek.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
