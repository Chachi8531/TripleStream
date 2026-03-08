import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TripleStream",
  description: "A premium streaming & social platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#0a0a0f] text-[#f0f0ff]">
        {children}
      </body>
    </html>
  );
}
