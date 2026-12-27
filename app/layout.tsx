import type { Metadata } from "next";
import "./globals.css";
import "@fontsource-variable/inter";
import { siteName } from "./brand";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: siteName,
  description: "Browse and filter your DSA problem sheet.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
