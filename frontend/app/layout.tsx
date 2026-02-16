import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TN Govt Bus Portal",
  description: "Public + Government bus portals",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  );
}

